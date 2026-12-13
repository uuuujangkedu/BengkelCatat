use laravel::auth::Authenticated;
use laravel::db;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;
use laravel::validation::invalid;
use serde::Serialize;

use crate::models::{Customer, Motorcycle, MotorcyclePolicy, User};
use crate::support::{normalize_plate, normalize_whatsapp};

#[laravel::query]
pub struct MotorcycleFilters {
    pub q: Option<String>,
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreMotorcycle {
    #[validate(required, max_length(120))]
    pub customer_name: String,
    #[validate(required, max_length(30))]
    pub whatsapp: String,
    #[validate(required, max_length(20))]
    pub plate: String,
    #[validate(required, max_length(120))]
    pub brand_model: String,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct MotorcycleItem {
    id: u64,
    plate: String,
    brand_model: String,
    customer_name: String,
    customer_whatsapp: String,
}

pub async fn index(
    Authenticated(user): Authenticated<User>,
    Query(filters): Query<MotorcycleFilters>,
) -> laravel::Result<Page> {
    head::merge(Head::new().title("Cari Motor"));

    let search = filters
        .q
        .as_deref()
        .map(str::trim)
        .filter(|value| !value.is_empty())
        .unwrap_or("")
        .to_owned();

    let mut query = Motorcycle::query()
        .filter(Motorcycle::workshop_id.eq(user.workshop_id))
        .with(Motorcycle::customer)
        .order_by(Motorcycle::created_at.desc())
        .order_by(Motorcycle::id.desc());

    if !search.is_empty() {
        let plate_query = normalize_plate(&search);
        let matching_customer_ids: Vec<u64> = Customer::query()
            .filter(Customer::workshop_id.eq(user.workshop_id) & Customer::name.contains(&search))
            .get()
            .await?
            .into_iter()
            .map(|customer| customer.id)
            .collect();

        let condition = if matching_customer_ids.is_empty() {
            Motorcycle::plate.contains(&plate_query) | Motorcycle::brand_model.contains(&search)
        } else {
            Motorcycle::plate.contains(&plate_query)
                | Motorcycle::brand_model.contains(&search)
                | Motorcycle::customer_id.is_in(&matching_customer_ids)
        };

        query = query.filter(condition);
    }

    let motorcycles: Vec<MotorcycleItem> = query
        .get()
        .await?
        .into_iter()
        .map(|motorcycle| MotorcycleItem {
            id: motorcycle.id,
            plate: motorcycle.plate,
            brand_model: motorcycle.brand_model,
            customer_name: motorcycle.customer.name.clone(),
            customer_whatsapp: motorcycle.customer.whatsapp.clone(),
        })
        .collect();

    Ok(inertia::render("Motorcycles/Index", props! { motorcycles, search }))
}

pub async fn create(Authenticated(_user): Authenticated<User>) -> Page {
    head::merge(Head::new().title("Tambah Motor"));

    inertia::render("Motorcycles/Create", ())
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StoreMotorcycle>,
) -> laravel::Result<Redirect> {
    let customer_name = form.customer_name.trim().to_owned();
    if customer_name.is_empty() {
        invalid!(customer_name => "Nama pelanggan wajib diisi.");
    }

    let brand_model = form.brand_model.trim().to_owned();
    if brand_model.is_empty() {
        invalid!(brand_model => "Merek dan tipe motor wajib diisi.");
    }

    let plate = normalize_plate(&form.plate);
    if plate.len() < 3 || plate.len() > 20 {
        invalid!(plate => "Nomor plat tidak valid.");
    }

    let Some(whatsapp) = normalize_whatsapp(&form.whatsapp) else {
        invalid!(whatsapp => "Nomor WhatsApp tidak valid. Contoh: 081234567890 atau 6281234567890.");
    };

    let duplicate_exists = Motorcycle::query()
        .filter(Motorcycle::workshop_id.eq(user.workshop_id) & Motorcycle::plate.eq(&plate))
        .exists()
        .await?;

    if duplicate_exists {
        invalid!(plate => "Nomor plat ini sudah terdaftar di bengkel Anda.");
    }

    let result = db::transaction(async |_| {
        let customer = match Customer::query()
            .filter(Customer::workshop_id.eq(user.workshop_id) & Customer::whatsapp.eq(&whatsapp))
            .first()
            .await?
        {
            Some(existing) => existing,
            None => {
                create!(Customer {
                    workshop_id: user.workshop_id,
                    name: &customer_name,
                    whatsapp: &whatsapp,
                })
                .await?
            }
        };

        create!(Motorcycle {
            workshop_id: user.workshop_id,
            customer: &customer,
            plate: &plate,
            brand_model: &brand_model,
        })
        .await
    })
    .await;

    let motorcycle = match result {
        Ok(motorcycle) => motorcycle,
        Err(error) if db::is_unique_violation(&error) => {
            invalid!(plate => "Nomor plat ini sudah terdaftar di bengkel Anda.");
        }
        Err(error) => return Err(error),
    };

    inertia::flash("toast", "Data pelanggan dan motor berhasil disimpan.")?;

    Ok(redirect!(show, &motorcycle))
}

pub async fn show(Authenticated(user): Authenticated<User>, Params(id): Params<u64>) -> laravel::Result<Page> {
    let motorcycle = Motorcycle::query()
        .filter(Motorcycle::workshop_id.eq(user.workshop_id))
        .with(Motorcycle::customer)
        .find(id)
        .await?
        .or_abort(404)?;

    user.authorize(MotorcyclePolicy::view, &motorcycle).await?;

    head::merge(Head::new().title(format!("Motor {}", motorcycle.plate)));

    let detail = MotorcycleItem {
        id: motorcycle.id,
        plate: motorcycle.plate,
        brand_model: motorcycle.brand_model,
        customer_name: motorcycle.customer.name.clone(),
        customer_whatsapp: motorcycle.customer.whatsapp.clone(),
    };

    Ok(inertia::render("Motorcycles/Show", props! { motorcycle => detail }))
}
