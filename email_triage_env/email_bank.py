"""Deterministic email dataset for the three tasks.

All emails are synthetic but realistic. The seed controls reproducibility.
"""

from typing import List
from .models import Email

# fmt: off
RAW_EMAILS: List[dict] = [
    # --- CRITICAL urgency, support dept ---
    {
        "email_id": "e001", "sender": "alice@example.com",
        "subject": "URGENT: Production database is down",
        "body": "Our production DB crashed 20 minutes ago. All customer transactions are failing. Revenue impact: ~$10k/min. Need immediate escalation to on-call DBA and CTO.",
        "timestamp": "2024-01-15T03:22:00Z",
        "thread_id": "t001",
        "ground_truth": {"urgency": "critical", "department": "engineering",
                         "summary": "Production database down causing revenue loss; needs immediate DBA and CTO escalation.",
                         "reply_keywords": ["escalate", "on-call", "acknowledge", "investigating"]},
    },
    # --- HIGH urgency, billing dept ---
    {
        "email_id": "e002", "sender": "bob@enterprise.com",
        "subject": "Invoice #4521 overdue by 90 days — legal action",
        "body": "Despite three reminders, invoice #4521 for $48,000 remains unpaid. We are prepared to refer this matter to our legal team by Friday if not resolved.",
        "timestamp": "2024-01-15T09:05:00Z",
        "thread_id": "t002",
        "ground_truth": {"urgency": "high", "department": "billing",
                         "summary": "$48k invoice 90 days overdue; legal action threatened by Friday.",
                         "reply_keywords": ["apology", "invoice", "resolve", "payment", "urgent"]},
    },
    # --- MEDIUM urgency, sales dept ---
    {
        "email_id": "e003", "sender": "carol@prospect.io",
        "subject": "Interested in enterprise plan — need pricing by next week",
        "body": "Hi, we're evaluating solutions for our 200-person team. Could you send enterprise pricing and a demo slot before next Tuesday? Our budget cycle closes on the 22nd.",
        "timestamp": "2024-01-15T11:30:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "medium", "department": "sales",
                         "summary": "Prospect requesting enterprise pricing and demo by Tuesday for 200-seat evaluation.",
                         "reply_keywords": ["pricing", "demo", "enterprise", "schedule"]},
    },
    # --- LOW urgency, marketing dept ---
    {
        "email_id": "e004", "sender": "dave@partner.co",
        "subject": "Co-marketing webinar idea for Q2",
        "body": "Would love to explore a joint webinar in April. No rush, just wanted to plant the seed. Let me know if the team is open to it.",
        "timestamp": "2024-01-15T14:10:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "low", "department": "marketing",
                         "summary": "Partner proposing optional co-marketing webinar for Q2; no deadline.",
                         "reply_keywords": ["webinar", "q2", "collaborate", "interested"]},
    },
    # --- SPAM ---
    {
        "email_id": "e005", "sender": "noreply@promo99.biz",
        "subject": "You've WON $1,000,000!!!",
        "body": "Congratulations!!! Click the link below to claim your prize. Limited time offer.",
        "timestamp": "2024-01-15T07:45:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "spam", "department": "other",
                         "summary": "Spam email claiming prize winnings.",
                         "reply_keywords": []},
    },
    # --- HIGH urgency, support ---
    {
        "email_id": "e006", "sender": "emily@client.net",
        "subject": "Data breach concern — unauthorized login to our account",
        "body": "We detected an unfamiliar login to our admin account from an IP in Eastern Europe. Please investigate immediately and help us secure the account.",
        "timestamp": "2024-01-15T16:55:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "high", "department": "support",
                         "summary": "Client reports potential unauthorized admin login from foreign IP; immediate investigation needed.",
                         "reply_keywords": ["investigate", "secure", "password", "2fa", "team"]},
    },
    # --- MEDIUM urgency, HR ---
    {
        "email_id": "e007", "sender": "frank@company.com",
        "subject": "Request for bereavement leave next week",
        "body": "I need to request bereavement leave from Monday to Wednesday due to a family loss. Please let me know the process.",
        "timestamp": "2024-01-15T17:30:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "medium", "department": "hr",
                         "summary": "Employee requesting 3-day bereavement leave starting Monday.",
                         "reply_keywords": ["condolences", "policy", "leave", "approved", "form"]},
    },
    # --- LOW urgency, engineering ---
    {
        "email_id": "e008", "sender": "grace@vendor.com",
        "subject": "New SDK v3.2 release notes",
        "body": "We've released SDK v3.2 with performance improvements and two new endpoints. Migration guide attached. Happy to schedule a call if helpful.",
        "timestamp": "2024-01-15T10:00:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "low", "department": "engineering",
                         "summary": "Vendor SDK v3.2 released with new endpoints and perf improvements; migration guide available.",
                         "reply_keywords": ["sdk", "update", "migration", "review"]},
    },
    # --- CRITICAL, legal ---
    {
        "email_id": "e009", "sender": "attorney@lawfirm.com",
        "subject": "Cease and desist notice — trademark infringement",
        "body": "Our client holds trademark rights to the term 'QuickSync'. Your recent marketing materials use this term. You have 7 days to cease use or face legal proceedings.",
        "timestamp": "2024-01-15T13:00:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "critical", "department": "legal",
                         "summary": "Cease and desist received for trademark infringement; 7-day deadline.",
                         "reply_keywords": ["legal", "counsel", "trademark", "respond", "deadline"]},
    },
    # --- MEDIUM, billing ---
    {
        "email_id": "e010", "sender": "henry@client2.org",
        "subject": "Question about subscription upgrade options",
        "body": "We're currently on the Starter plan. Can you walk me through what's included in Professional and what the upgrade process looks like?",
        "timestamp": "2024-01-15T12:15:00Z",
        "thread_id": None,
        "ground_truth": {"urgency": "medium", "department": "billing",
                         "summary": "Customer inquiring about upgrading from Starter to Professional plan.",
                         "reply_keywords": ["professional", "features", "upgrade", "pricing", "plan"]},
    },
]
# fmt: on


def get_emails(task_id: str) -> List[Email]:
    """Return ordered email list for the given task (all tasks use same bank)."""
    return [Email(**{k: v for k, v in e.items() if k != "ground_truth"}) for e in RAW_EMAILS]


def get_ground_truth(email_id: str) -> dict:
    for e in RAW_EMAILS:
        if e["email_id"] == email_id:
            return e["ground_truth"]
    raise KeyError(f"Unknown email_id: {email_id}")
