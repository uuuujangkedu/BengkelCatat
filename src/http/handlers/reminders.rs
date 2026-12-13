use laravel::auth::Authenticated;
use laravel::head::{self, Head};
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde::Serialize;

use crate::models::{Customer, Motorcycle, Service, User, Workshop};
use crate::support::{jakarta_today, whatsapp_reminder_url};

#[derive(Serialize)]
#[serde(rename_all = "camelCase")]
struct ReminderItem {
    service_id: u64,
    motorcycle_id: u64,
    plate: String,
    brand_model: String,
    customer_name: String,
    customer_whatsapp: String,
    last_service_date: String,
    last_description: String,
    remind_on: String,
    is_overdue: bool,
    days_overdue: i64,
    whatsapp_url: String,
}

#[laravel::auth::page(home)]
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    head::merge(Head::new().title("Pengingat Servis"));

    let today = jakarta_today();
    let workshop_name = Workshop::find(user.workshop_id)
        .await?
        .map(|workshop| workshop.name)
        .unwrap_or_else(|| laravel::config().app.name.clone());

    let due_services = Service::query()
        .filter(
            Service::workshop_id.eq(user.workshop_id)
                & Service::remind_on.is_not_null()
                & Service::remind_on.le(today)
                & Service::reminded_at.is_null()
                & Service::reminder_closed_at.is_null(),
        )
        .with(Service::motorcycle)
        .order_by(Service::remind_on.asc())
        .order_by(Service::id.asc())
        .get()
        .await?;

    let customer_ids: Vec<u64> = due_services
        .iter()
        .map(|service| service.motorcycle.customer_id)
        .collect();

    let customers = if customer_ids.is_empty() {
        Vec::new()
    } else {
        Customer::query()
            .filter(Customer::workshop_id.eq(user.workshop_id) & Customer::id.is_in(&customer_ids))
            .get()
            .await?
    };

    let mut reminders = Vec::with_capacity(due_services.len());
    let mut due_today_count: usize = 0;
    let mut overdue_count: usize = 0;

    for service in due_services {
        let Some(remind_on) = service.remind_on else {
            continue;
        };

        let motorcycle: &Motorcycle = &service.motorcycle;
        let Some(customer) = customers.iter().find(|item| item.id == motorcycle.customer_id) else {
            continue;
        };

        let days_overdue = remind_on.diff_in_days(&today);
        let is_overdue = remind_on < today;

        if is_overdue {
            overdue_count += 1;
        } else {
            due_today_count += 1;
        }

        let whatsapp_url = whatsapp_reminder_url(
            &customer.whatsapp,
            &customer.name,
            &motorcycle.plate,
            &motorcycle.brand_model,
            &workshop_name,
        );

        reminders.push(ReminderItem {
            service_id: service.id,
            motorcycle_id: motorcycle.id,
            plate: motorcycle.plate.clone(),
            brand_model: motorcycle.brand_model.clone(),
            customer_name: customer.name.clone(),
            customer_whatsapp: customer.whatsapp.clone(),
            last_service_date: service.service_date.to_string(),
            last_description: service.description,
            remind_on: remind_on.to_string(),
            is_overdue,
            days_overdue,
            whatsapp_url,
        });
    }

    Ok(inertia::render(
        "Reminders/Index",
        props! {
            reminders,
            today => today.to_string(),
            dueTodayCount => due_today_count,
            overdueCount => overdue_count,
        },
    ))
}
