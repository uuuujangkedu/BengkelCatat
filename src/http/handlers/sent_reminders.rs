use laravel::auth::Authenticated;
use laravel::inertia;
use laravel::model::update;
use laravel::prelude::*;

use crate::http::handlers::reminders;
use crate::models::{Service, ServicePolicy, User};

pub async fn store(
    Authenticated(user): Authenticated<User>,
    Params(service_id): Params<u64>,
) -> laravel::Result<Redirect> {
    let mut service = Service::query()
        .filter(Service::workshop_id.eq(user.workshop_id))
        .find(service_id)
        .await?
        .or_abort(404)?;

    user.authorize(ServicePolicy::update, &service).await?;

    if service.reminded_at.is_none() {
        update!(service {
            reminded_at: Some(laravel::now().timestamp()),
        })
        .await?;
    }

    inertia::flash("toast", "Pengingat ditandai sudah terkirim.")?;

    Ok(redirect!(reminders::index))
}
