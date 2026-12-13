use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("workshops", |table| {
            table.id();
            table.string("name");
            table.string("phone").length(32);
            table.timestamps();
        })
        .await
}
