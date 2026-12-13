use laravel::prelude::*;

use crate::http::handlers::reminders;

pub fn routes(route: &mut Router) {
    route.get("/", reminders::index);

    route.fallback(async || laravel::abort(404));
}
