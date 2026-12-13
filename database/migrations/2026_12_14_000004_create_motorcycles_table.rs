use laravel::db::Transaction;

pub async fn migrate(tx: &mut Transaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("motorcycles", |table| {
            table.id();
            table.foreign_id("workshop_id").constrained().cascade_on_delete();
            table.foreign_id("customer_id").constrained().cascade_on_delete();
            table.string("plate").length(20);
            table.string("brand_model").length(120);
            table.timestamps();

            table.unique(["workshop_id", "plate"]);
            table.index(["workshop_id", "customer_id"]);
        })
        .await
}
