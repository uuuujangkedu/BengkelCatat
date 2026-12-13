use laravel::time::civil::Date;

pub fn jakarta_today() -> Date {
    laravel::now()
        .in_tz("Asia/Jakarta")
        .map(|zoned| zoned.date())
        .unwrap_or_else(|_| laravel::time::today())
}

pub fn normalize_plate(raw: &str) -> String {
    raw.chars()
        .filter(|character| !character.is_whitespace())
        .flat_map(char::to_uppercase)
        .collect()
}

pub fn normalize_whatsapp(raw: &str) -> Option<String> {
    let digits: String = raw.chars().filter(|character| character.is_ascii_digit()).collect();

    let normalized = if let Some(rest) = digits.strip_prefix('0') {
        format!("62{rest}")
    } else if digits.starts_with('8') {
        format!("62{digits}")
    } else {
        digits
    };

    if normalized.starts_with("62") && (10..=15).contains(&normalized.len()) {
        Some(normalized)
    } else {
        None
    }
}
