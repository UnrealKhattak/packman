/* Everything the shop owner needs to fill in lives here. Leave a value empty and the site hides it or says it isn't ready. */
window.SHOP = {
  sample: true,         // demo mode: shows a "Place a sample order" button that sends nothing. Set to false, and delete the robots line in index.html, before opening the shop
  price: null,          // the whole set (2 medium, 2 large, 1 extra large, 1 pump) in rupees, for example 2499
  prices: { medium: null, large: null, extraLarge: null, pump: null }, // one of each on its own, used for any other mix
  delivery: null,       // delivery charge in rupees, 0 for free
  deliveryTime: '',     // for example '3 to 5 working days'
  orderEndpoint: '',    // web address that receives orders as JSON (POST)
  whatsapp: '',         // used only if there is no orderEndpoint; digits with country code, for example 923001234567
  instagram: '',        // handle without the @
  returns: ''           // one plain sentence describing the returns policy
};
