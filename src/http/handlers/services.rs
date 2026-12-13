use laravel::auth::Authenticated;
use laravel::db;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use laravel::time::civil::Date;
use laravel::validation::{Sometimes, invalid};
use serde::Serialize;

use crate::http::handlers::motorcycles;
use crate::models::{Motorcycle, MotorcyclePolicy, Service, User};
use crate::support::jakarta_today;

#[laravel::input]
#[validate(authenticated)]
pub struct StoreService {
    #[validate(required)]
    pub service_date: Date,
    #[validate(required)]
    pub odometer: u32,
    #[validate(required, max_length(2000))]
    pub description: String,
    #[validate(required)]
    pub cost: u64,
    pub remind_on: Sometimes<Option<Date>>,
}

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct MotorcycleSummary {
    id: u64,
    plate: String,
    brand_model: String,
    customer_name: String,
}

pub async fn create(
    Authenticated(user): Authenticated<User>,
    Params(motorcycle_id): Params<u64>,
) -> laravel::Result<Page> {
    let motorcycle = Motorcycle::query()
        .filter(Motorcycle::workshop_id.eq(user.workshop_id))
        .with(Motorcycle::customer)
        .find(motorcycle_id)
        .await?
        .or_abort(404)?;

    user.authorize(MotorcyclePolicy::view, &motorcycle).await?;

    head::merge(Head::new().title(format!("Catat Servis · {}", motorcycle.plate)));

    let today = jakarta_today();
    let default_remind_on = today.plus(60.days());

    let summary = MotorcycleSummary {
        id: motorcycle.id,
        plate: motorcycle.plate,
        brand_model: motorcycle.brand_model,
        customer_name: motorcycle.customer.name.clone(),
    };

    Ok(inertia::render(
        "Services/Create",
        props! {
            motorcycle => summary,
            defaultServiceDate => today.to_string(),
            defaultRemindOn => default_remind_on.to_string(),
        },
    ))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(motorcycle_id): Params<u64>,
    Valid(form): Valid<StoreService>,
) -> laravel::Result<Redirect> {
    let motorcycle = Motorcycle::query()
        .filter(Motorcycle::workshop_id.eq(user.workshop_id))
        .find(motorcycle_id)
        .await?
        .or_abort(404)?;

    user.authorize(MotorcyclePolicy::view, &motorcycle).await?;

    let description = form.description.trim().to_owned();
    if description.is_empty() {
        invalid!(description => "Pekerjaan servis wajib diisi.");
    }

    let remind_on = match form.remind_on {
        Sometimes::Missing => Some(form.service_date.plus(60.days())),
        Sometimes::Present(date) => date,
    };

    let now = laravel::now().timestamp();

    db::transaction(async |_| {
        update!(
            Service::query().filter(
                Service::workshop_id.eq(user.workshop_id)
                    & Service::motorcycle_id.eq(motorcycle.id)
                    & Service::remind_on.is_not_null()
                    & Service::reminded_at.is_null()
                    & Service::reminder_closed_at.is_null()
            ) {
                reminder_closed_at: Some(now),
            }
        )
        .await?;

        create!(Service {
            workshop_id: user.workshop_id,
            motorcycle: &motorcycle,
            user: &user,
            service_date: form.service_date,
            odometer: form.odometer,
            description: &description,
            cost: form.cost,
            remind_on,
        })
        .await?;

        Ok(())
    })
    .await?;

    inertia::flash("toast", "Catatan servis berhasil disimpan.")?;

    Ok(redirect!(motorcycles::show, &motorcycle))
}
