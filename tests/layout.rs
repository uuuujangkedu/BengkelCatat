use laravel::testing::prelude::*;

#[laravel::test]
async fn home_page_renders_indonesian_mobile_layout(app: Application) {
    let response = app.get("/").await;

    response
        .assert_ok()
        .assert_see_html(r#"<html lang="id">"#)
        .assert_see_html("viewport-fit=cover");

    response.assert_head().title("Pengingat Servis · BengkelCatat");

    response
        .assert_inertia()
        .component("Reminders/Index")
        .equals("name", "BengkelCatat");
}

#[laravel::test]
async fn missing_page_renders_indonesian_error_page(app: Application) {
    let response = app.get("/halaman-tidak-ada").await;

    response.assert_not_found();

    response.assert_head().title("Halaman Tidak Ditemukan · BengkelCatat");

    response.assert_inertia().component("Error").equals("error.status", 404);
}
