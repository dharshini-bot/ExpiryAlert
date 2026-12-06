
# ExpiryAlert - Smart Product Expiry Tracker

ExpiryAlert is a web-based product expiry and inventory management application.

## Features

- Add new products
- Edit product information
- Delete products
- Track expiry dates automatically
- Identify expired products
- Identify products expiring within 7 days
- Search products
- Filter products by expiry status
- Dashboard statistics
- Browser-based data persistence using LocalStorage
- Responsive user interface

## Technologies Used

- HTML5
- CSS3
- JavaScript
- Browser LocalStorage

## Installation

1. Download or clone this repository.
2. Open the ExpiryAlert folder in VS Code.
3. Open index.html in your browser.
4. Start managing your products.

You can also use the VS Code Live Server extension.

## How It Works

The application calculates the remaining days using each product's expiry date.

- Expired: Expiry date has passed.
- Expiring Soon: Expires within 7 days, including today.
- Safe: More than 7 days remaining.

## Data Storage

Product information is stored in the browser's LocalStorage.

Data remains available in the same browser unless its site data is cleared.

## Developer

Student Portfolio Project

## License

MIT License
