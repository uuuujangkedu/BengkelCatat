use laravel::auth::Authenticated;
use laravel::db;
use laravel::hash::Password;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Service, User, UserPolicy, UserRole};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreStaff {
    #[validate(required, max_length(120))]
    pub name: String,
    #[transform(lowercase)]
    #[validate(required, email, max_length(255))]
    pub email: String,
    #[validate(required, password)]
    pub password: Password,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct StaffMember {
    id: u64,
    name: String,
    email: String,
    role: UserRole,
    can_delete: bool,
    has_services: bool,
}

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    user.authorize(UserPolicy::manage_staff, ()).await?;

    head::merge(Head::new().title("Kelola Staf"));

    let users = User::query()
        .filter(User::workshop_id.eq(user.workshop_id))
        .order_by(User::id.asc())
        .get()
        .await?;

    let mut members = Vec::with_capacity(users.len());
    for member in users {
        let has_services = Service::query()
            .filter(Service::workshop_id.eq(user.workshop_id) & Service::user_id.eq(member.id))
            .exists()
            .await?;

        let can_delete = member.id != user.id && member.role == UserRole::Staff && !has_services;

        members.push(StaffMember {
            id: member.id,
            name: member.name,
            email: member.email,
            role: member.role,
            can_delete,
            has_services,
        });
    }

    Ok(inertia::render("Staff/Index", props! { members }))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreStaff>,
) -> laravel::Result<Redirect> {
    user.authorize(UserPolicy::manage_staff, ()).await?;

    let name = form.name.trim().to_owned();
    if name.is_empty() {
        invalid!(name => "Nama staf wajib diisi.");
    }

    if User::query().filter(User::email.eq(&form.email)).exists().await? {
        invalid!(email => "Email ini sudah terdaftar.");
    }

    let result = create!(User {
        workshop_id: user.workshop_id,
        name: &name,
        email: &form.email,
        role: UserRole::Staff,
        email_verified_at: Some(laravel::now().timestamp()),
        password: &form.password,
    })
    .await;

    match result {
        Ok(_) => {}
        Err(error) if db::is_unique_violation(&error) => {
            invalid!(email => "Email ini sudah terdaftar.");
        }
        Err(error) => return Err(error),
    }

    inertia::flash("toast", "Akun mekanik/staf berhasil ditambahkan.")?;

    Ok(redirect!(index))
}

pub async fn destroy(Authenticated(user): Authenticated<User>, Params(id): Params<u64>) -> laravel::Result<Redirect> {
    user.authorize(UserPolicy::manage_staff, ()).await?;

    let target = User::find(id).await?.or_abort(404)?;
    user.authorize(UserPolicy::delete_staff, &target).await?;

    let has_services = Service::query()
        .filter(Service::workshop_id.eq(user.workshop_id) & Service::user_id.eq(target.id))
        .exists()
        .await?;

    if has_services {
        inertia::flash(
            "toast",
            "Akun staf ini tidak dapat dihapus karena sudah memiliki riwayat catatan servis.",
        )?;

        return Ok(redirect!(index));
    }

    target.delete().await?;

    inertia::flash("toast", "Akun staf berhasil dihapus.")?;

    Ok(redirect!(index))
}
