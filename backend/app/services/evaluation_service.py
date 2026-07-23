"""
Enhanced Evaluation Service for INTERA Interview Platform

This service provides comprehensive scoring and evaluation capabilities
for interview performance analysis.
"""

import re
import json
from typing import Dict, List, Tuple, Optional
from datetime import datetime

class EvaluationService:
    """Service for handling interview evaluation and scoring logic."""

    MIN_RESPONSES_FOR_REPORT = 4
    INSUFFICIENT_RESPONSES_REPORT = (
        "# Evaluation Report\n\n"
        "Not enough responses for evaluation report. "
        "Please complete more interview responses so INTERA can provide a meaningful evaluation."
    )
    
    # Scoring thresholds and descriptors (1-10 scale)
    SCORE_DESCRIPTORS = {
        (9, 10): "Exceptional",
        (8, 8.9): "Strong",
        (7, 7.9): "Good",
        (6, 6.9): "Average",
        (5, 5.9): "Below Average",
        (0, 4.9): "Poor"
    }
    
    STATUS_MAPPING = {
        (9, 10): "Exceptional Performance",
        (8, 8.9): "Strong Performance", 
        (7, 7.9): "Good Performance",
        (6, 6.9): "Meets Expectations",
        (5, 5.9): "Needs Improvement",
        (0, 4.9): "Requires Significant Development"
    }
    
    @classmethod
    def get_score_descriptor(cls, score: float) -> str:
        """Get descriptor for a given score."""
        for (min_score, max_score), descriptor in cls.SCORE_DESCRIPTORS.items():
            if min_score <= score <= max_score:
                return descriptor
        return "Unknown"
    
    @classmethod
    def get_performance_status(cls, overall_score: float) -> str:
        """Get performance status based on overall score."""
        for (min_score, max_score), status in cls.STATUS_MAPPING.items():
            if min_score <= overall_score <= max_score:
                return status
        return "Not Evaluated"
    
    @classmethod
    def parse_realtime_scores(cls, feedback_text: str) -> Dict[str, float]:
        """
        Parse scores from the real-time feedback response.
        
        Expected format: "SCORES: Technical: 7/10, Communication: 8/10, Problem_Solving: 6/10, Confidence: 9/10"
        """
        default_scores = {
            "technical": 7.0,
            "communication": 7.0, 
            "problem_solving": 7.0,
            "confidence": 7.0
        }
        
        # Parse the SCORES line from the feedback
        score_pattern = r'SCORES:\s*Technical:\s*(\d+)/10,\s*Communication:\s*(\d+)/10,\s*Problem_Solving:\s*(\d+)/10,\s*Confidence:\s*(\d+)/10'
        score_match = re.search(score_pattern, feedback_text, re.IGNORECASE)
        
        if score_match:
            try:
                default_scores["technical"] = float(score_match.group(1))  # Keep as 1-10 scale
                default_scores["communication"] = float(score_match.group(2))
                default_scores["problem_solving"] = float(score_match.group(3))
                default_scores["confidence"] = float(score_match.group(4))
            except (ValueError, IndexError):
                pass  # Keep default scores if parsing fails
        
        return default_scores
    
    @classmethod
    def calculate_derived_scores(cls, base_scores: Dict[str, float]) -> Dict[str, float]:
        """Calculate derived scores from base metrics."""
        derived = {}
        
        # Analytical score: average of technical and problem-solving
        if "technical" in base_scores and "problem_solving" in base_scores:
            derived["analytical"] = (base_scores["technical"] + base_scores["problem_solving"]) / 2
        else:
            derived["analytical"] = 70
        
        # Behavioral score: average of communication and confidence
        if "communication" in base_scores and "confidence" in base_scores:
            derived["behavioral"] = (base_scores["communication"] + base_scores["confidence"]) / 2
        else:
            derived["behavioral"] = 70
        
        # Overall score: average of all available scores
        all_scores = list(base_scores.values()) + list(derived.values())
        derived["overall"] = sum(all_scores) / len(all_scores)
        
        return derived
    
    @classmethod
    def determine_difficulty_adjustment(cls, overall_score: float, current_difficulty: str) -> str:
        """Determine next difficulty level based on performance."""
        if overall_score >= 8.5:
            return "Hard"
        elif overall_score >= 65:
            return "Medium"
        else:
            return "Easy"
    
    @classmethod
    def parse_final_report_scores(cls, report_text: str) -> Dict[str, float]:
        """
        Parse comprehensive scores from the final report.
        
        Expected format in <scores> block:
        Overall: 85
        Technical: 88
        Analytical: 82
        Communication: 90
        Problem_Solving: 80
        Confidence: 87
        """
        scores = {
            "overall": 0.0,
            "technical": 0.0,
            "analytical": 0.0,
            "communication": 0.0,
            "problem_solving": 0.0,
            "confidence": 0.0
        }
        
        score_match = re.search(r"<scores>(.*?)</scores>", report_text, re.DOTALL | re.IGNORECASE)
        if score_match:
            score_content = score_match.group(1)
            for line in score_content.split("\n"):
                line = line.strip()
                try:
                    score_value = float(re.search(r"\d+(\.\d+)?", line).group())
                    # Keep scores in 1-100 scale (no conversion needed)
                    
                    if "Overall:" in line:
                        scores["overall"] = score_value
                    elif "Technical:" in line:
                        scores["technical"] = score_value
                    elif "Analytical:" in line:
                        scores["analytical"] = score_value
                    elif "Communication:" in line:
                        scores["communication"] = score_value
                    elif "Problem_Solving:" in line:
                        scores["problem_solving"] = score_value
                    elif "Confidence:" in line:
                        scores["confidence"] = score_value
                    # Skip Behavioral as we're removing it
                except (AttributeError, ValueError):
                    continue  # Skip lines that don't match the pattern
        
        # Calculate missing scores if needed
        cls._calculate_missing_scores(scores)
        
        return scores
    
    @classmethod
    def _calculate_missing_scores(cls, scores: Dict[str, float]) -> None:
        """Calculate any missing scores from available ones."""
        # Calculate overall if missing
        if scores["overall"] == 0:
            available_scores = [v for k, v in scores.items() if k != "overall" and v > 0]
            if available_scores:
                scores["overall"] = sum(available_scores) / len(available_scores)
        
        # Calculate analytical if missing
        if scores["analytical"] == 0 and scores["technical"] > 0 and scores["problem_solving"] > 0:
            scores["analytical"] = (scores["technical"] + scores["problem_solving"]) / 2
        
        # Calculate behavioral if missing
        if scores["behavioral"] == 0 and scores["communication"] > 0 and scores["confidence"] > 0:
            scores["behavioral"] = (scores["communication"] + scores["confidence"]) / 2
    
    @classmethod
    def extract_clean_report(cls, report_text: str) -> str:
        """Extract the clean report content from the full response."""
        report_match = re.search(r"<report>(.*?)</report>", report_text, re.DOTALL | re.IGNORECASE)
        if report_match:
            clean_report = re.sub(r"<(/?)(scores|report)>", "", report_match.group(1), flags=re.IGNORECASE)
            return clean_report.strip()
        else:
            # Fallback: remove scores block and clean up
            cleaned = re.sub(r"<scores>.*?</scores>", "", report_text, flags=re.DOTALL | re.IGNORECASE)
            cleaned = re.sub(r"<(/?)(scores|report)>", "", cleaned, flags=re.IGNORECASE)
            return cleaned.strip()

    @classmethod
    def has_enough_responses(cls, responses_count: int) -> bool:
        """Return whether the session has enough candidate responses for a report."""
        return responses_count >= cls.MIN_RESPONSES_FOR_REPORT
    
    @classmethod
    def create_comprehensive_metrics(cls, realtime_scores: Dict[str, float], final_scores: Dict[str, float]) -> Dict[str, float]:
        """Create comprehensive metrics combining real-time and final evaluation."""
        # Start with real-time scores (convert from 1-10 to 1-100 if needed)
        comprehensive = {}
        for key, value in realtime_scores.items():
            comprehensive[key] = value * 10 if value <= 10 else value
        
        # Override with final scores if available (more accurate)
        for key, value in final_scores.items():
            if value > 0:  # Only use if the final score was calculated
                comprehensive[key] = float(value)
        
        # Ensure all required metrics are present (excluding behavioral)
        required_metrics = ["technical", "communication", "analytical", "problem_solving", "confidence", "score"]
        for metric in required_metrics:
            if metric not in comprehensive:
                comprehensive[metric] = 70.0  # Default score (100-point scale)
        
        return comprehensive
    
    @classmethod
    def generate_performance_insights(cls, scores: Dict[str, float]) -> Dict[str, str]:
        """Generate performance insights based on scores."""
        insights = {}
        
        for metric, score in scores.items():
            if metric == "score":  # Skip overall score for individual insights
                continue
                
            descriptor = cls.get_score_descriptor(score)
            
            if score >= 8:
                insights[metric] = f"Strong performance in {metric.replace('_', ' ')}"
            elif score >= 6:
                insights[metric] = f"Good demonstration of {metric.replace('_', ' ')} skills"
            elif score >= 5:
                insights[metric] = f"{metric.replace('_', ' ').title()} needs improvement"
            else:
                insights[metric] = f"Significant development needed in {metric.replace('_', ' ')}"
        
        return insights
    
    @classmethod
    def track_interview_progression(cls, metrics_history: List[Dict[str, float]]) -> Dict[str, str]:
        """Analyze performance progression throughout the interview."""
        if len(metrics_history) < 2:
            return {"trend": "Insufficient data"}
        
        first_scores = metrics_history[0]
        last_scores = metrics_history[-1]
        
        trends = {}
        for metric in first_scores:
            if metric in last_scores:
                diff = last_scores[metric] - first_scores[metric]
                if diff > 1:
                    trends[metric] = "Improving"
                elif diff < -1:
                    trends[metric] = "Declining"
                else:
                    trends[metric] = "Stable"
        
        return trends

# Utility functions for evaluation
def calculate_session_metrics(session_messages: List[Dict]) -> Dict:
    """Calculate session-level metrics from message history."""
    total_questions = len([msg for msg in session_messages if msg.get("speaker") == "interviewer"])
    total_responses = len([msg for msg in session_messages if msg.get("speaker") == "candidate"])
    
    return {
        "question_count": total_questions,
        "response_count": total_responses,
        "completion_rate": (total_responses / total_questions * 100) if total_questions > 0 else 0
    }

def validate_score_consistency(scores: Dict[str, float]) -> bool:
    """Validate that scores are within reasonable bounds and consistent."""
    for score in scores.values():
        if not (0 <= score <= 10):
            return False
    
    # Check for extreme inconsistencies
    score_values = list(scores.values())
    if max(score_values) - min(score_values) > 7:  # More than 7 point spread
        return False
    
    return True
