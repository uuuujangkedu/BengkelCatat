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

pub fn percent_encode(input: &str) -> String {
    let mut encoded = String::with_capacity(input.len());

    for byte in input.bytes() {
        let is_unreserved = byte.is_ascii_alphanumeric() || matches!(byte, b'-' | b'_' | b'.' | b'~');

        if is_unreserved {
            encoded.push(char::from(byte));
        } else {
            encoded.push('%');
            encoded.push(hex_upper(byte >> 4));
            encoded.push(hex_upper(byte & 0x0F));
        }
    }

    encoded
}

pub fn whatsapp_reminder_url(
    whatsapp: &str,
    customer_name: &str,
    plate: &str,
    brand_model: &str,
    workshop_name: &str,
) -> String {
    let safe_number: String = whatsapp
        .chars()
        .filter(|character| character.is_ascii_digit())
        .collect();

    let message = format!(
        "Halo {customer_name}, kami dari {workshop_name} mengingatkan jadwal servis berkala motor {brand_model} ({plate}) sudah jatuh tempo. Silakan mampir ke bengkel kami. Terima kasih."
    );

    format!("https://wa.me/{safe_number}?text={}", percent_encode(&message))
}

fn hex_upper(nibble: u8) -> char {
    match nibble {
        0..=9 => char::from(b'0' + nibble),
        10..=15 => char::from(b'A' + (nibble - 10)),
        _ => '0',
    }
}
