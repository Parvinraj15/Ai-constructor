from datetime import date
import re

EMAIL_REGEX = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]{2,}$')
NAME_REGEX = re.compile(r'^[A-Za-z][A-Za-z\s.\'-]{1,119}$')
PHONE_REGEX = re.compile(r'^\+?[\d\s\-()]{10,18}$')

VALID_QUALITIES = {'Economy', 'Standard', 'Premium', 'Grade-A Industrial'}
VALID_PROJECT_STATUSES = {'Planned', 'In Progress', 'Delayed', 'Completed', 'On Hold'}
VALID_TASK_STATUSES = {'Pending', 'In Progress', 'Completed', 'Delayed'}
VALID_EXPENSE_CATEGORIES = {'Materials', 'Labour', 'Equipment', 'Permits', 'Other'}


def parse_iso_date(raw_val: str | None) -> date | None:
    if not raw_val:
        return None
    try:
        return date.fromisoformat(str(raw_val).strip())
    except ValueError:
        return None


def parse_positive_float(raw_val) -> float | None:
    try:
        val = float(raw_val)
        return val if val > 0 else None
    except (TypeError, ValueError):
        return None


def parse_positive_int(raw_val, minimum: int = 1) -> int | None:
    try:
        val = int(raw_val)
        return val if val >= minimum else None
    except (TypeError, ValueError):
        return None


def validate_project_payload(data: dict, partial: bool = False) -> tuple[dict, dict[str, str]]:
    errors: dict[str, str] = {}
    cleaned: dict = {}

    text_rules = [
        ('project_name', 3, 'Type correctly: Enter a project name (at least 3 characters).'),
        ('project_type', 2, 'Type correctly: Select or enter a project type.'),
        ('construction_location', 2, 'Type correctly: Enter a construction city or location.'),
    ]
    for field, min_len, msg in text_rules:
        if field in data or not partial:
            val = (data.get(field) or '').strip()
            if len(val) < min_len:
                errors[field] = msg
            else:
                cleaned[field] = val

    if 'land_area' in data or not partial:
        val = parse_positive_float(data.get('land_area'))
        if val is None:
            errors['land_area'] = 'Type correctly: Land area must be a number greater than 0.'
        else:
            cleaned['land_area'] = val

    if 'built_up_area' in data or not partial:
        val = parse_positive_float(data.get('built_up_area'))
        if val is None:
            errors['built_up_area'] = 'Type correctly: Built-up area must be a number greater than 0.'
        else:
            cleaned['built_up_area'] = val

    if 'num_floors' in data or not partial:
        val = parse_positive_int(data.get('num_floors'), 1)
        if val is None:
            errors['num_floors'] = 'Type correctly: Number of floors must be at least 1.'
        else:
            cleaned['num_floors'] = val

    if 'estimated_labour_count' in data or not partial:
        val = parse_positive_int(data.get('estimated_labour_count'), 1)
        if val is None:
            errors['estimated_labour_count'] = (
                'Type correctly: Estimated labour count must be at least 1.'
            )
        else:
            cleaned['estimated_labour_count'] = val

    if 'planned_budget' in data or not partial:
        val = parse_positive_float(data.get('planned_budget'))
        if val is None:
            errors['planned_budget'] = 'Type correctly: Planned budget must be greater than 0.'
        else:
            cleaned['planned_budget'] = val

    if 'start_date' in data or not partial:
        d = parse_iso_date(data.get('start_date'))
        if d is None:
            errors['start_date'] = 'Type correctly: Choose a valid project start date (YYYY-MM-DD).'
        else:
            cleaned['start_date'] = d

    if 'expected_completion_date' in data or not partial:
        d = parse_iso_date(data.get('expected_completion_date'))
        if d is None:
            errors['expected_completion_date'] = (
                'Type correctly: Choose a valid completion date (YYYY-MM-DD).'
            )
        else:
            cleaned['expected_completion_date'] = d

    if (
        'start_date' in cleaned
        and 'expected_completion_date' in cleaned
        and cleaned['expected_completion_date'] <= cleaned['start_date']
    ):
        errors['expected_completion_date'] = (
            'Type correctly: Expected completion date must be after the start date.'
        )

    if 'construction_quality' in data or not partial:
        q = (data.get('construction_quality') or 'Standard').strip()
        if q not in VALID_QUALITIES:
            errors['construction_quality'] = (
                'Type correctly: Quality must be Economy, Standard, Premium, or Grade-A Industrial.'
            )
        else:
            cleaned['construction_quality'] = q

    if 'status' in data:
        st = (data.get('status') or '').strip()
        if st not in VALID_PROJECT_STATUSES:
            errors['status'] = 'Type correctly: Invalid project status selected.'
        else:
            cleaned['status'] = st

    if 'material_requirements' in data:
        cleaned['material_requirements'] = (data.get('material_requirements') or '').strip() or None

    return cleaned, errors


def validate_email_value(email: str) -> str | None:
    cleaned = (email or '').strip().lower()
    if not EMAIL_REGEX.match(cleaned):
        return 'Type correctly: Enter a valid email format like name@builders.com.'
    return None


def validate_registration_payload(data: dict) -> dict[str, str]:
    errors: dict[str, str] = {}

    full_name = (data.get('full_name') or '').strip()
    email = (data.get('email') or '').strip().lower()
    phone = (data.get('phone') or '').strip()
    password = data.get('password') or ''

    if not NAME_REGEX.match(full_name):
        errors['full_name'] = (
            'Type correctly: Enter your full name using letters only (e.g., Arjun Sharma).'
        )

    email_err = validate_email_value(email)
    if email_err:
        errors['email'] = email_err

    digits = re.sub(r'\D', '', phone)
    if not PHONE_REGEX.match(phone) or len(digits) < 10 or len(digits) > 15:
        errors['phone'] = (
            'Type correctly: Enter 10 to 15 digits with optional + country code (e.g., +91 98765 43210).'
        )

    strong_pwd = (
        len(password) >= 8
        and any(c.isupper() for c in password)
        and any(c.islower() for c in password)
        and any(c.isdigit() for c in password)
    )
    if not strong_pwd:
        errors['password'] = (
            'Type correctly: Use 8+ characters with at least 1 uppercase letter, 1 lowercase letter, and 1 number.'
        )

    return errors


def validate_login_payload(data: dict) -> dict[str, str]:
    errors: dict[str, str] = {}
    email_err = validate_email_value(data.get('email') or '')
    if email_err:
        errors['email'] = email_err

    password = data.get('password') or ''
    if len(password) < 8:
        errors['password'] = 'Type correctly: Enter your password (minimum 8 characters).'

    return errors
