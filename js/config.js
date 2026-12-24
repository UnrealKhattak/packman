/* Everything the shop owner needs to fill in lives here. Leave a value empty and the site hides it or says it isn't ready. */
window.SHOP = {
  sample: true,         // demo mode: shows a "Place a sample order" button that sends nothing. Set to false, and delete the robots line in index.html, before opening the shop
  // PLACEHOLDER PRICES, made up for the demo. Replace all of them before opening the shop
  price: 2699,          // the whole set (2 medium, 2 large, 1 extra large, 1 pump) in rupees
  prices: { medium: 400, large: 500, extraLarge: 650, pump: 550 }, // one of each on its own, used for anything beyond whole sets
  delivery: 200,        // delivery charge in rupees, 0 for free
  deliveryTime: '',     // for example '3 to 5 working days'
  orderEndpoint: '',    // web address that receives orders as JSON (POST) and answers within 15 seconds. The same order number twice is one order
  whatsapp: '',         // used only if there is no orderEndpoint; digits with country code, for example 923001234567
  instagram: '',        // handle without the @
  returns: ''           // one plain sentence describing the returns policy
};
