/* =========================================================
   PRODUCTS DATA  (sizes, grams and prices)
   NOTE: Product images are NOT here. Change them directly in
   the <img> tags inside index.html and products.html.
   ========================================================= */
const PRODUCTS = [
  {
    id: 1,
    name: "Al-Bahar Al-Makhlout (Mixed Spices)",
    options: { label: "Taste", values: ["Normal", "Spicy"] },
    sizes: [
      { label: "Large", grams: "400g", price: 3 },
      { label: "Small", grams: "", price: 1.5 }
    ]
  },
  {
    id: 2,
    name: "Biryani Masala",
    sizes: [
      { label: "Large", grams: "400g", price: 3.5 },
      { label: "Small", grams: "150g", price: 2 }
    ]
  },
  {
    id: 3,
    name: "Kabsa Masala",
    sizes: [
      { label: "Large", grams: "400g", price: 4 },
      { label: "Small", grams: "150g", price: 2 }
    ]
  },
  {
    id: 4,
    name: "Curry Masala",
    sizes: [
      { label: "Large", grams: "400g", price: 3.5 },
      { label: "Small", grams: "150g", price: 2 }
    ]
  },
  {
    id: 5,
    name: "Chicken, Meat & Fish Masala",
    sizes: [
      { label: "Large", grams: "400g", price: 3 },
      { label: "Small", grams: "150g", price: 1.5 }
    ]
  },
  {
    id: 6,
    name: "Al-Qabooli Al-Makshoud Masala",
    sizes: [
      { label: "Large", grams: "300g", price: 2.5 },
      { label: "Small", grams: "150g", price: 1.5 }
    ]
  },
  {
    id: 7,
    name: "Barbecue Masala",
    sizes: [{ label: "Pack", grams: "1kg", price: 3.5 }]
  },
  {
    id: 8,
    name: "Coffee",
    sizes: [{ label: "Pack", grams: "500g", price: 3.5 }]
  },
  {
    id: 9,
    name: "Maggi",
    sizes: [{ label: "Pack", grams: "120g", price: 2.5 }]
  },
  {
    id: 10,
    name: "Karak Tea Mix (Ready-Made)",
    sizes: [{ label: "Pack", grams: "300g", price: 3 }]
  },
  {
    id: 11,
    name: "Black Tea",
    sizes: [{ label: "Pack", grams: "300g", price: 3 }]
  }
];
