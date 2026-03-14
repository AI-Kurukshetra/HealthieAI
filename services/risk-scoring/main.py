from typing import Any

from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI(title="Helix Risk Scoring Service", version="0.1.0")


def clamp(value: float, minimum: float, maximum: float) -> float:
    return max(minimum, min(maximum, value))


STATE_RISK_INDEX = {
    "CA": 0.74,
    "CO": 0.41,
    "FL": 0.89,
    "IL": 0.48,
    "NY": 0.53,
    "OH": 0.39,
    "TX": 0.66,
    "WA": 0.35,
}

RISK_FACTOR_WEIGHTS = {
    "Aging roof": 13,
    "Ammonia refrigeration": 14,
    "Biological samples": 6,
    "Cold storage equipment": 6,
    "Coastal wind exposure": 16,
    "Equipment aging": 10,
    "Hazardous materials": 17,
    "High cargo turnover": 8,
    "Hospitality occupancy": 9,
    "Outdated electrical": 15,
    "Sprinkler impairment": 14,
    "Temperature controlled": 5,
    "Wildfire fringe": 13,
    "Welding operations": 12,
}


class ApplicationPayload(BaseModel):
    business_name: str
    state: str
    revenue: float
    employee_count: int
    coverage_requested: float
    claims_count: int = 0
    claims_amount: float = 0
    risk_factors: list[str] = Field(default_factory=list)
    financial_health: str = "Stable"
    document_count: int = 0


class DocumentPayload(BaseModel):
    document_type: str
    text: str


def calculate_score(payload: ApplicationPayload) -> dict[str, Any]:
    geographic_score = round(clamp(STATE_RISK_INDEX.get(payload.state, 0.46) * 24, 5, 24))
    property_score = round(
        clamp(
            sum(RISK_FACTOR_WEIGHTS.get(factor, 7) for factor in payload.risk_factors) / 3.2,
            6,
            28,
        )
    )
    claims_score = round(
        clamp(payload.claims_count * 7 + payload.claims_amount / 85000, 2, 26)
    )
    financial_adjustment = {
        "Strong": 2,
        "Stable": 7,
        "Constrained": 13,
    }.get(payload.financial_health, 7)
    coverage_pressure = payload.coverage_requested / max(payload.revenue, 1)
    financial_score = round(clamp(financial_adjustment + coverage_pressure * 8, 3, 22))
    risk_score = round(
        clamp(
            8
            + geographic_score
            + property_score
            + claims_score
            + financial_score
            - min(payload.document_count, 4) * 2,
            0,
            100,
        )
    )

    fraud_flags: list[str] = []
    fraud_score = 8

    if payload.coverage_requested > payload.revenue * 1.75:
      fraud_flags.append("Requested limits materially exceed stated revenue.")
      fraud_score += 16

    if payload.employee_count < 15 and payload.revenue > 12000000:
      fraud_flags.append("Revenue-to-headcount ratio is inconsistent with peer cohort.")
      fraud_score += 14

    if payload.claims_count == 0 and "Hazardous materials" in payload.risk_factors:
      fraud_flags.append("Loss history appears unusually clean for the stated hazard class.")
      fraud_score += 10

    if payload.document_count < 2:
      fraud_flags.append("Sparse documentation reduced confidence in application quality.")
      fraud_score += 8

    claim_probability = clamp(
        risk_score * 0.74 + payload.claims_count * 4.2 - payload.document_count * 1.5,
        8,
        94,
    )

    if risk_score <= 35:
      risk_category = "Low"
    elif risk_score <= 70:
      risk_category = "Medium"
    else:
      risk_category = "High"

    confidence = clamp(94 - fraud_score / 2 - max(0, 4 - payload.document_count) * 5, 51, 96)

    return {
        "risk_score": risk_score,
        "risk_category": risk_category,
        "claim_probability": round(claim_probability, 1),
        "fraud_score": round(clamp(fraud_score, 0, 100)),
        "confidence": round(confidence, 1),
        "explanation": [
            f"Geography contributed {geographic_score} points based on catastrophe and litigation trends.",
            f"Property hazards contributed {property_score} points across {len(payload.risk_factors)} flagged factors.",
            f"Claims history contributed {claims_score} points from {payload.claims_count} losses.",
            f"Financial resilience contributed {financial_score} points under the stated leverage profile.",
        ],
        "fraud_flags": fraud_flags,
    }


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/score")
def score(payload: ApplicationPayload) -> dict[str, Any]:
    return calculate_score(payload)


@app.post("/fraud-detection")
def fraud_detection(payload: ApplicationPayload) -> dict[str, Any]:
    score = calculate_score(payload)
    return {
        "fraud_score": score["fraud_score"],
        "flags": score["fraud_flags"],
        "confidence": score["confidence"],
    }


@app.post("/claims-probability")
def claims_probability(payload: ApplicationPayload) -> dict[str, Any]:
    score = calculate_score(payload)
    return {
        "claim_probability": score["claim_probability"],
        "risk_category": score["risk_category"],
    }


@app.post("/document-analysis")
def document_analysis(payload: DocumentPayload) -> dict[str, Any]:
    text = payload.text
    revenue = None
    claims = None
    anomalies: list[str] = []

    if "revenue" in text.lower():
        revenue = text.lower().split("revenue", 1)[1][:24].strip()

    if "claims" in text.lower():
        claims = text.lower().split("claims", 1)[1][:12].strip()

    if "estimate only" in text.lower() or "unaudited" in text.lower():
        anomalies.append("Financial values are marked as estimates.")

    if "unsigned" in text.lower() or "draft" in text.lower():
        anomalies.append("Document appears unsigned or draft.")

    return {
        "summary": f"Parsed {payload.document_type} and extracted structured underwriting fields.",
        "confidence": round(clamp(92 - len(anomalies) * 11, 55, 95), 1),
        "extracted_fields": {
            "reported_revenue_excerpt": revenue,
            "reported_claims_excerpt": claims,
            "document_type": payload.document_type,
            "sprinkler_present": "sprinkler" in text.lower(),
        },
        "anomalies": anomalies,
    }
