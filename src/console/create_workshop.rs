use laravel::console::{Console, command};
use laravel::db;
use laravel::model::create;

use crate::models::{User, UserRole, Workshop};
use crate::support::normalize_whatsapp;

/// Buat bengkel baru beserta akun pemilik (owner).
#[command("workshop:create")]
pub async fn create_workshop(
    /// Nama bengkel.
    #[arg(long)]
    name: Option<String>,
    /// Nomor WA/telepon bengkel (misal 0812xxxx atau 62812xxxx).
    #[arg(long)]
    phone: Option<String>,
    /// Nama pemilik bengkel.
    #[arg(long)]
    owner_name: Option<String>,
    /// Email login pemilik bengkel.
    #[arg(long)]
    email: Option<String>,
    /// Kata sandi pemilik bengkel (minimal 8 karakter).
    #[arg(long)]
    password: Option<String>,
    console: &mut Console,
) -> laravel::Result<u8> {
    let name = match name {
        Some(value) => value,
        None => console.ask("Nama bengkel").await?,
    };
    let name = name.trim().to_owned();
    if name.is_empty() {
        console.error("Nama bengkel wajib diisi.");
        return Ok(1);
    }

    let raw_phone = match phone {
        Some(value) => value,
        None => console.ask("Nomor WhatsApp bengkel").await?,
    };
    let Some(phone) = normalize_whatsapp(&raw_phone) else {
        console.error("Nomor WhatsApp tidak valid (gunakan format 08xx atau 628xx).");
        return Ok(1);
    };

    let owner_name = match owner_name {
        Some(value) => value,
        None => console.ask("Nama pemilik").await?,
    };
    let owner_name = owner_name.trim().to_owned();
    if owner_name.is_empty() {
        console.error("Nama pemilik wajib diisi.");
        return Ok(1);
    }

    let email = match email {
        Some(value) => value,
        None => console.ask("Email pemilik").await?,
    };
    let email = email.trim().to_lowercase();
    if !email.contains('@') {
        console.error("Email pemilik tidak valid.");
        return Ok(1);
    }

    if User::query().filter(User::email.eq(&email)).exists().await? {
        console.error(format!("Email `{email}` sudah terdaftar."));
        return Ok(1);
    }

    let password = match password {
        Some(value) => value,
        None => console.password("Kata sandi pemilik (min. 8 karakter)").await?,
    };
    if password.len() < 8 {
        console.error("Kata sandi minimal 8 karakter.");
        return Ok(1);
    }

    let (workshop, owner) = db::transaction(async |_| {
        let workshop = create!(Workshop {
            name: &name,
            phone: &phone,
        })
        .await?;

        let owner = create!(User {
            workshop: &workshop,
            name: &owner_name,
            email: &email,
            role: UserRole::Owner,
            email_verified_at: Some(laravel::now().timestamp()),
            password: &password,
        })
        .await?;

        Ok((workshop, owner))
    })
    .await?;

    console.success(format!(
        "Bengkel `{}` (ID {}) dan pemilik `{}` berhasil dibuat.",
        workshop.name, workshop.id, owner.email
    ));

    Ok(0)
}
