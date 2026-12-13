use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{motorcycles, reminders, sent_reminders, services, sessions, staff};

pub fn routes(route: &mut Router) {
    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.get("/", reminders::index);
        route.post("/pengingat/{id}/terkirim", sent_reminders::store);
        route.post("/logout", sessions::destroy);

        route.get("/motor", motorcycles::index);
        route.get("/motor/tambah", motorcycles::create);
        route.post("/motor", motorcycles::store);
        route.get("/motor/{id}", motorcycles::show);

        route.get("/motor/{id}/servis/tambah", services::create);
        route.post("/motor/{id}/servis", services::store);

        route.get("/staf", staff::index);
        route.post("/staf", staff::store);
        route.delete("/staf/{id}", staff::destroy);
    });

    route.fallback(async || laravel::abort(404));
}
