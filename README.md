# SalesFlow — Sales ETL Dashboard

A responsive browser dashboard based on the **Sales Data ETL Pipeline** project README.

## Run the website
1. Extract the ZIP file.
2. Open the `sales_etl_website` folder.
3. Double-click `index.html`, or open the folder in VS Code and use the Live Server extension.

No npm installation or build step is required.

## What's included
- Responsive dashboard layout
- ETL pipeline overview: Extract → Transform → Load
- Sample project metrics from the README (5,080 extracted; 4,856 loaded)
- Data-quality breakdown
- Monthly sales and category charts (illustrative sample chart values)
- Star-schema cards for `fact_sales`, `dim_customer`, `dim_product`, and `dim_date`
- CSV import for a browser-side row-count preview

## Important implementation notes
- The dashboard starts with the sample counts documented in the project README.
- The chart values are illustrative because the README does not provide the underlying monthly/category sales values.
- CSV import is a local browser preview. It does not run the Python ETL scripts or write to MySQL.
- The **Run pipeline** button is a demo interaction. To execute the actual ETL, connect the frontend to a backend API that invokes your Python pipeline safely.

## Suggested next integration
Create backend API endpoints such as:
- `GET /api/etl/status`
- `POST /api/etl/run`
- `GET /api/analytics/monthly-sales`
- `GET /api/analytics/category-sales`
- `GET /api/warehouse/tables`

Then replace the demo data in `app.js` with API responses. Keep database credentials on the server; never put MySQL passwords in frontend JavaScript.
