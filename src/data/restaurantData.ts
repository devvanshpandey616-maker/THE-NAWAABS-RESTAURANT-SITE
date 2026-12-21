import type { GuestReview, MenuItem, SignatureDish } from '../types';

export const RESTAURANT_INFO = {
  name: 'The Nawaabs',
  hindiName: 'थे नवाबस',
  tagline: 'Savour the Royal Journey of Awadh',
  subtitle: 'Full of Tradition',
  chefName: 'Chef Naved Patel',
  address: '18A/5/4-D, Fatehabad Rd, opp. Axis bank, Bansal Nagar, Tajganj, Agra, Uttar Pradesh 282001',
  shortAddress: 'Fatehabad Rd, Tajganj, Agra',
  plusCode: '526Q+Q2 Agra, Uttar Pradesh',
  phone: '070270 24829',
  phoneHref: 'tel:+917027024829',
  hours: 'Open daily · Closes 11:45 PM',
  priceRange: '₹400–₹1,600 per person',
  rating: 4.6,
  totalGoogleReviews: 3731,
  branches: ['Agra', 'Mumbai', 'Pune'],
  logoUrl: '/assets/aistudio/Screenshot_2026-12-18_132643_831f8207.png',
  heroImage: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.31_AM__3__23e83b5c.jpeg',
  chefPortrait: '/src/assets/images/chef_naved_patel_1797624345891.jpg',
  gallery: [
    {
      src: '/assets/aistudio/Screenshot_2026-12-18_134304_774fc297.png',
      title: 'Royal Dining Hall',
      caption: 'Hand-carved maroon gold walls & marble tables',
    },
    {
      src: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.32_AM_8ef6b949.jpeg',
      title: 'Tajganj Flagship',
      caption: 'Fatehabad Road, Agra — open till 11:45 PM',
    },
    {
      src: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.32_AM__1__769768a9.jpeg',
      title: 'The Nawaabi Dastarkhwan',
      caption: 'Signature curries, rolls, kebabs & saffron rice',
    },
    {
      src: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.31_AM__1__cbee6169.jpeg',
      title: 'Lucknowi Prawns Biryani',
      caption: 'Slow-dum cooked in hammered copper lagan',
    },
    {
      src: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.30_AM_a935b92c.jpeg',
      title: 'Red Thai Curry',
      caption: 'Fragrant Asian selection crafted fresh to order',
    },
    {
      src: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.31_AM__2__749f3c6c.jpeg',
      title: 'Aromatic Zeera Rice',
      caption: 'Aged basmati tempered with whole spices',
    },
  ],
  highlights: [
    'Rooftop seating',
    'Private dining room',
    'Wheelchair-accessible entrance & parking',
    'Valet & free parking lot',
    'Family friendly & kids menu',
    'Dine-in · Takeaway · Drive-through',
    'Vegetarian & Vegan options',
    'Cards · Google Pay · NFC',
  ],
};

export const SIGNATURE_DISHES: SignatureDish[] = [
  {
    id: 'sig-nalli-nihari',
    name: 'Nalli Nihari',
    carouselLabel: ['NALLI', 'NIHARI'],
    description:
      "Nalli Nihari is a slow cooked mutton curry. The word Nihar originates from the Arabic word 'Nahar' which means 'day'. It was originally eaten by Nawabs in the Mughal Empire as a breakfast item after their morning prayers. Served with 2 Big Chunk of nalli",
    portion: '2 Big Nalli Pieces',
    price: 499,
    diet: 'non-veg',
    image: '/src/assets/images/dish_nalli_nihari_1797624344743.jpg',
    isCarouselFeatured: true,
    circleScale: 1.38,
    theme: {
      bg: '#5A1320',
      ink: '#F7E3B5',
      accent: '#D4AF37',
      eyebrow: 'SIGNATURE I · ₹499',
    },
  },
  {
    id: 'sig-charcoal-tangdi',
    name: 'Charcoal Tangdi',
    carouselLabel: ['CHARCOAL', 'TANGDI'],
    description:
      "One of its kind starter you will ever see in restaurants — our signature dish using activated charcoal powder to deliver an earthy burst of smoky flavour.",
    portion: '4 pieces (100g each)',
    price: 399,
    diet: 'non-veg',
    image: '/src/assets/images/dish_charcoal_tangdi_1797624344301.jpg',
    isCarouselFeatured: true,
    circleScale: 1.31,
    theme: {
      bg: '#2A181D',
      ink: '#F5D68E',
      accent: '#E5B94C',
      eyebrow: 'SIGNATURE II · ₹399',
    },
  },
  {
    id: 'sig-awadhi-biryani',
    name: 'Awadhi Mutton Biryani',
    carouselLabel: ['AWADHI', 'BIRYANI'],
    description:
      'A royal dish that indeed needs no introduction — beautifully spiced and fragrant layers of biryani rice centered with juicy, tender meat and masalas.',
    portion: '4 pieces Mutton with bone',
    price: 329,
    diet: 'non-veg',
    image: '/src/assets/images/dish_awadhi_biryani_1797624345920.jpg',
    isCarouselFeatured: true,
    circleScale: 1.16,
    theme: {
      bg: '#163D34',
      ink: '#F4DFB0',
      accent: '#D4AF37',
      eyebrow: 'SIGNATURE III · ₹329',
    },
  },
  {
    id: 'sig-mushroom-galouti',
    name: 'Mushroom Galouti',
    carouselLabel: ['MUSHROOM', 'GALOUTI'],
    description:
      'The irresistible mushroom galouti is reminiscent of the Mughal glory. Mushroom minced and flavoured with Indian spices and bound together with the magic of chef special masala.',
    portion: '8 pieces',
    price: 359,
    diet: 'veg',
    image: '/src/assets/images/dish_mushroom_galouti_1797624346392.jpg',
    isCarouselFeatured: true,
    circleScale: 1.31,
    theme: {
      bg: '#7A3D17',
      ink: '#FCEBC7',
      accent: '#F0CA65',
      eyebrow: 'SIGNATURE IV · ₹359',
    },
  },
  {
    id: 'sig-mutton-tundey',
    name: 'Mutton Tundey Kebab',
    carouselLabel: ['MUTTON', 'TUNDEY'],
    description:
      'Tunde ke kabab was introduced to the Nawab of Awadh Wajid Ali Shah. Made out of finely minced mutton meat, popular in Lucknow and also known as Galouti kebab.',
    portion: '8 pieces',
    price: 449,
    diet: 'non-veg',
    image: '/src/assets/images/dish_mutton_tundey_1797624347460.jpg',
    isCarouselFeatured: true,
    circleScale: 1.36,
    theme: {
      bg: '#42152E',
      ink: '#F7DFC2',
      accent: '#E2B857',
      eyebrow: 'SIGNATURE V · ₹449',
    },
  },
  {
    id: 'sig-papad-kabab',
    name: 'Papad Ke Kabab',
    description:
      'A crisp kebab of stuffed paneer and potato filling encased in papad, deep fried and served in golden bite-sized pieces.',
    portion: '8 pieces',
    price: 319,
    diet: 'veg',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.32_AM__2__feabedc5.jpeg',
    isCarouselFeatured: false,
  },
  {
    id: 'sig-veg-shami',
    name: 'Veg Shami Kebab',
    description:
      'An Awadhi dish crafted from black chickpeas. Crisp and succulent kebabs guaranteed to change how vegetarian kebabs taste.',
    portion: '8 pieces',
    price: 329,
    diet: 'veg',
    image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.31_AM_a7220e49.jpeg',
    isCarouselFeatured: false,
  },
];

export const MENU_CATEGORIES = [
  'Rolls',
  'Soup',
  'Veg Tikka & Kebabs',
  'Veg Asian Starters',
  'Nawaabs Special Tandoori',
  'Special Tangdi',
  'Non Veg Tikka & Kebabs',
  'Asian Non Veg Starters',
  'Veg Indian Curry',
  'Non Veg Salan',
  'Tawa',
  'Asian Main Course',
  'Noodles',
  'Chinese Rice',
  'Biryani',
  'Rice',
  'Dal',
  'Breads',
  'Sides',
  'Dessert',
  'Beverages',
];

export const FULL_MENU: MenuItem[] = [
  // ROLLS (Roomali / Paratha)
  { id: 'r1', name: 'Egg And Cheese Roll', category: 'Rolls', description: 'Flaky paratha or soft roomali wrapped with spiced egg and melted cheese.', diet: 'egg', priceText: '₹179', options: [{ label: 'Standard', price: 179 }] },
  { id: 'r2', name: 'Paneer Tikka Masala Roll', category: 'Rolls', description: 'Char-grilled paneer tikka rolled with tangy masala and mint chutney.', diet: 'veg', priceText: '₹209', options: [{ label: 'Standard', price: 209 }] },
  { id: 'r3', name: 'Chicken Tikka Masala Roll', category: 'Rolls', description: 'Smoky chicken tikka folded into warm roomali or paratha.', diet: 'non-veg', priceText: '₹239', options: [{ label: 'Standard', price: 239 }] },
  { id: 'r4', name: 'Bhuna Chicken Roll', category: 'Rolls', description: 'Slow-roasted bhuna chicken with caramelised onions and house spices.', diet: 'non-veg', priceText: '₹249', options: [{ label: 'Standard', price: 249 }] },
  { id: 'r5', name: 'Butter Chicken Roll', category: 'Rolls', description: 'Rich velvety butter chicken wrapped warm with pickled shallots.', diet: 'non-veg', priceText: '₹259', options: [{ label: 'Standard', price: 259 }] },
  { id: 'r6', name: 'Chicken Seekh Kebab Roll', category: 'Rolls', description: 'Juicy Lucknowi chicken seekh skewered fresh and rolled in chutney.', diet: 'non-veg', priceText: '₹259', options: [{ label: 'Standard', price: 259 }] },
  { id: 'r7', name: 'Tundey Kebab Roll', category: 'Rolls', description: 'Our iconic melt-in-mouth mutton Tundey wrapped inside warm ulta paratha.', diet: 'non-veg', priceText: '₹289', options: [{ label: 'Standard', price: 289 }] },

  // SOUP
  { id: 's1', name: 'Shahi Badami Shorba', category: 'Soup', description: 'A creamy and nutty soup made with almonds and a subtle mix of spices creating a silky and flavourful broth.', diet: 'veg', priceText: '₹219 / ₹249', options: [{ label: 'Veg', price: 219 }, { label: 'Chicken', price: 249 }] },
  { id: 's2', name: 'Tamatar Tulsi ka Shorba', category: 'Soup', description: 'A comforting blend of ripe tomatoes and fresh basil leaves, slow-simmered with Indian spices.', diet: 'veg', priceText: '₹229', options: [{ label: 'Standard', price: 229 }] },
  { id: 's3', name: 'Paya Shorba', category: 'Soup', description: 'A traditional soup made with slow-cooked lamb trotters, rich in collagen and flavoured with aromatic spices.', diet: 'non-veg', priceText: '₹289', options: [{ label: 'Standard', price: 289 }] },
  { id: 's4', name: 'Manchow Soup', category: 'Soup', description: 'A rich, aromatic broth infused with ginger, garlic, and oriental spices, garnished with crisp noodles.', diet: 'veg', priceText: '₹199 / ₹239', options: [{ label: 'Veg', price: 199 }, { label: 'Chicken', price: 239 }] },
  { id: 's5', name: 'Lemon Coriander Soup', category: 'Soup', description: 'A refreshing clear soup infused with the zest of lemon and freshness of coriander.', diet: 'veg', priceText: '₹199 / ₹239', options: [{ label: 'Veg', price: 199 }, { label: 'Chicken', price: 239 }] },
  { id: 's6', name: 'Hot and Sour Soup', category: 'Soup', description: 'A spicy, tangy soup brimming with vegetables and oriental flavours balanced with soy and chilli.', diet: 'veg', priceText: '₹199 / ₹239', options: [{ label: 'Veg', price: 199 }, { label: 'Chicken', price: 239 }] },
  { id: 's7', name: 'Thukpa Soup', category: 'Soup', description: 'Inspired by Tibet, this soulful noodle soup combines rich broth, garden-fresh vegetables, and seasoning.', diet: 'veg', priceText: '₹219 / ₹299', options: [{ label: 'Veg', price: 219 }, { label: 'Chicken', price: 299 }] },
  { id: 's8', name: 'Tom Kha', category: 'Soup', description: 'A fragrant Thai coconut soup with galangal, lemongrass, lime, and chili.', diet: 'veg', priceText: '₹269 / ₹289 / ₹299', options: [{ label: 'Veg', price: 269 }, { label: 'Chicken', price: 289 }, { label: 'Prawn', price: 299 }] },
  { id: 's9', name: 'Spicy Seafood Soup', category: 'Soup', description: 'A fiery seafood medley simmered in a flavourful broth with ginger, garlic, and chilli.', diet: 'non-veg', priceText: '₹289', options: [{ label: 'Standard', price: 289 }] },

  // VEG TIKKA & KEBABS
  { id: 'vtk1', name: 'Veg Soya Chaap Lahori / Achari / Malai', category: 'Veg Tikka & Kebabs', description: 'A flavourful medium spicy preparation cooked in selected marination tikka/achari/malai in tandoor.', diet: 'veg', priceText: '₹369', options: [{ label: 'Lahori', price: 369 }, { label: 'Achari', price: 369 }, { label: 'Malai', price: 369 }] },
  { id: 'vtk2', name: 'Paneer Tikka Lahori / Achari / Malai', category: 'Veg Tikka & Kebabs', description: 'Chunks of paneer marinated in spiced yogurt and grilled in a tandoor for smoky charred flavour.', diet: 'veg', priceText: '₹379', options: [{ label: 'Lahori', price: 379 }, { label: 'Achari', price: 379 }, { label: 'Malai', price: 379 }] },
  { id: 'vtk3', name: 'Mushroom Galouti', category: 'Veg Tikka & Kebabs', description: 'Succulent minced mushroom kebabs seasoned with royal spices and slow-cooked to perfection.', diet: 'veg', priceText: '₹389', isSignature: true, options: [{ label: 'Standard', price: 389 }] },
  { id: 'vtk4', name: 'Veg Gilafi Seekh', category: 'Veg Tikka & Kebabs', description: 'Finely minced vegetables shaped onto skewers and wrapped in a vibrant coat of peppers and herbs.', diet: 'veg', priceText: '₹399', options: [{ label: 'Standard', price: 399 }] },
  { id: 'vtk5', name: 'Dahi ke Kebab', category: 'Veg Tikka & Kebabs', description: 'Hung yogurt and grated paneer blended with spices — crisp golden outside, velvety moist inside.', diet: 'veg', priceText: '₹399', options: [{ label: 'Standard', price: 399 }] },
  { id: 'vtk6', name: 'Kalmi Mushroom Tikka', category: 'Veg Tikka & Kebabs', description: 'Juicy button mushrooms marinated in yogurt, cream, and royal spices, stuffed with herbs.', diet: 'veg', priceText: '₹399', options: [{ label: 'Standard', price: 399 }] },
  { id: 'vtk7', name: 'Lahori Broccoli', category: 'Veg Tikka & Kebabs', description: 'Delectable kebab made with broccoli and tikka marinade, grilled to golden-brown perfection.', diet: 'veg', priceText: '₹409', options: [{ label: 'Standard', price: 409 }] },

  // VEG ASIAN STARTERS
  { id: 'vas1', name: 'Smoked Classic Paneer Chilly', category: 'Veg Asian Starters', description: 'Fresh cottage cheese tossed in a hot garlic sauce with crisp vegetables and a hint of smokiness.', diet: 'veg', priceText: '₹379', options: [{ label: 'Standard', price: 379 }] },
  { id: 'vas2', name: 'Shanghai Vegetable Spring Roll', category: 'Veg Asian Starters', description: 'Hand-rolled parcels of spiced vegetables wrapped in crisp pastry, served golden and warm.', diet: 'veg', priceText: '₹385', options: [{ label: 'Standard', price: 385 }] },
  { id: 'vas3', name: 'Thai Chilli Basil Cottage Cheese', category: 'Veg Asian Starters', description: 'Delicately sautéed cottage cheese tossed with fresh basil, Thai chillies, and aromatic herbs.', diet: 'veg', priceText: '₹399', options: [{ label: 'Standard', price: 399 }] },
  { id: 'vas4', name: 'Exotic Asian Vegetable Crispy', category: 'Veg Asian Starters', description: 'Crisp-fried seasonal vegetables finished in a delicate sweet-and-spicy glaze.', diet: 'veg', priceText: '₹409', options: [{ label: 'Standard', price: 409 }] },
  { id: 'vas5', name: 'Honey Chilli Lotus Stems', category: 'Veg Asian Starters', description: 'Golden-fried lotus stems coated in a glossy honey and chilli glaze.', diet: 'veg', priceText: '₹409', options: [{ label: 'Standard', price: 409 }] },
  { id: 'vas6', name: 'Crispy Potatoes Served In Kung Pao Sauce', category: 'Veg Asian Starters', description: 'Lightly fried potatoes coated in rich Kung Pao sauce with veggies, garlic, and gentle heat.', diet: 'veg', priceText: '₹409', options: [{ label: 'Standard', price: 409 }] },
  { id: 'vas7', name: 'Mushroom Chilli Fry', category: 'Veg Asian Starters', description: 'Fresh button mushrooms sautéed with bell peppers and onions in a mildly spiced preparation.', diet: 'veg', priceText: '₹419', options: [{ label: 'Standard', price: 419 }] },

  // NAWAABS SPECIAL TANDOORI
  { id: 'nst1', name: 'Chicken Tandoori', category: 'Nawaabs Special Tandoori', description: 'Classic chicken marinated in yogurt and royal spices, roasted crisp in a clay tandoor.', diet: 'non-veg', priceText: '₹349 / ₹649', options: [{ label: 'Half', price: 349 }, { label: 'Full', price: 649 }] },
  { id: 'nst2', name: 'Special Shezwan Tandoori', category: 'Nawaabs Special Tandoori', description: 'Succulent chicken marinated in fiery Schezwan sauce and grilled to smoky perfection with mint dip.', diet: 'non-veg', priceText: '₹369 / ₹669', options: [{ label: 'Half', price: 369 }, { label: 'Full', price: 669 }] },
  { id: 'nst3', name: 'Afghani Tandoori', category: 'Nawaabs Special Tandoori', description: 'Incredibly moist and tender roasted chicken marinated with yogurt, kasoori methi, and mild spices.', diet: 'non-veg', priceText: '₹399 / ₹699', options: [{ label: 'Half', price: 399 }, { label: 'Full', price: 699 }] },

  // SPECIAL TANGDI (4 PC)
  { id: 'st1', name: 'Lahori Tangdi', category: 'Special Tangdi', description: 'Chicken drumsticks marinated in Lahori spices, curd, and red special masala (4 pcs).', diet: 'non-veg', priceText: '₹459', options: [{ label: '4 pcs', price: 459 }] },
  { id: 'st2', name: 'Cheesy Cream Tangdi', category: 'Special Tangdi', description: 'Creamy preparation with cashew and melon paste adding a rich hint of cheese and cream (4 pcs).', diet: 'non-veg', priceText: '₹469', options: [{ label: '4 pcs', price: 469 }] },
  { id: 'st3', name: 'Kalmi Tangdi', category: 'Special Tangdi', description: 'Marinated drumsticks infused with yogurt and kalmi spices, grilled to a smoky charred finish (4 pcs).', diet: 'non-veg', priceText: '₹479', options: [{ label: '4 pcs', price: 479 }] },

  // NON VEG TIKKA & KEBABS
  { id: 'nvtk1', name: 'Chicken Shaami Kebab', category: 'Non Veg Tikka & Kebabs', description: 'Cooked chicken combined with lentils and pathar spices, shaped into patties and shallow fried.', diet: 'non-veg', priceText: '₹319', options: [{ label: 'Standard', price: 319 }] },
  { id: 'nvtk2', name: 'Amritsari Fry Chicken / Fish', category: 'Non Veg Tikka & Kebabs', description: 'Crisp fried preparation marinated with curry leaves powder and fragrant spices.', diet: 'non-veg', priceText: '₹399 / ₹469', options: [{ label: 'Chicken', price: 399 }, { label: 'Fish', price: 469 }] },
  { id: 'nvtk3', name: 'Chicken Tikka Lahori / Achari / Malai', category: 'Non Veg Tikka & Kebabs', description: 'Tender chicken marinated in yogurt-based blend of tikka, achari, or malai spices and grilled.', diet: 'non-veg', priceText: '₹429', options: [{ label: 'Lahori', price: 429 }, { label: 'Achari', price: 429 }, { label: 'Malai', price: 429 }] },
  { id: 'nvtk4', name: 'Murgh Kalmi Tikka', category: 'Non Veg Tikka & Kebabs', description: 'Marinated chicken tikka infused with yogurt and royal spices, grilled until smoky.', diet: 'non-veg', priceText: '₹449', options: [{ label: 'Standard', price: 449 }] },
  { id: 'nvtk5', name: 'Signature Seekh Kebab Chicken / Mutton', category: 'Non Veg Tikka & Kebabs', description: 'Minced kebab crafted with secret Lucknowi spices giving an earthy royal aroma.', diet: 'non-veg', priceText: '₹499 / ₹599', options: [{ label: 'Chicken', price: 499 }, { label: 'Mutton', price: 599 }] },
  { id: 'nvtk6', name: 'Tandoori Prawns / Pomfret', category: 'Non Veg Tikka & Kebabs', description: 'Juicy prawns or pomfret marinated in yogurt, spices, and lemon, chargrilled in the tandoor.', diet: 'non-veg', priceText: '₹579 / ₹659', options: [{ label: 'Prawns', price: 579 }, { label: 'Pomfret', price: 659 }] },
  { id: 'nvtk7', name: 'Lahori Fish Tikka', category: 'Non Veg Tikka & Kebabs', description: 'Boneless fish pieces mixed in a yogurt-based marination and finished in the tandoor.', diet: 'non-veg', priceText: '₹599', options: [{ label: 'Standard', price: 599 }] },
  { id: 'nvtk8', name: 'Nawaabs Tundey Kebab', category: 'Non Veg Tikka & Kebabs', description: 'Introduced to Nawab Wajid Ali Shah — finely minced mutton galouti kebab from Lucknow.', diet: 'non-veg', priceText: '₹619', isSignature: true, options: [{ label: 'Standard', price: 619 }] },
  { id: 'nvtk9', name: 'Mutton Boti Kebab', category: 'Non Veg Tikka & Kebabs', description: 'Tender cubes of mutton marinated in yogurt and royal spices, skewered and chargrilled.', diet: 'non-veg', priceText: '₹649', options: [{ label: 'Standard', price: 649 }] },

  // ASIAN NON VEG STARTERS
  { id: 'anv1', name: 'Drums of Heaven in Schezwan Sauce', category: 'Asian Non Veg Starters', description: 'Juicy chicken drumettes tossed in a rich Schezwan sauce with bold garlic and spice.', diet: 'non-veg', priceText: '₹459', options: [{ label: 'Standard', price: 459 }] },
  { id: 'anv2', name: 'Smoked Classic Chicken Chilli', category: 'Asian Non Veg Starters', description: 'Tender chicken morsels sautéed with peppers, onions, and chillies in a smoky glaze.', diet: 'non-veg', priceText: '₹469', options: [{ label: 'Standard', price: 469 }] },
  { id: 'anv3', name: 'Chicken Crispy (Hong Kong)', category: 'Asian Non Veg Starters', description: 'Shredded chicken fried golden and tossed in a subtly spiced soy-pepper glaze.', diet: 'non-veg', priceText: '₹479', options: [{ label: 'Standard', price: 479 }] },
  { id: 'anv4', name: 'Kung Pao Chicken', category: 'Asian Non Veg Starters', description: 'Crisp chicken in signature Kung Pao reduction with bell peppers, chillies, and roasted peanuts.', diet: 'non-veg', priceText: '₹489', options: [{ label: 'Standard', price: 489 }] },
  { id: 'anv5', name: 'Chilli Garlic Prawns', category: 'Asian Non Veg Starters', description: 'Tender prawns cooked with veggies and aromatic garlic-chilli sauce.', diet: 'non-veg', priceText: '₹599', options: [{ label: 'Standard', price: 599 }] },
  { id: 'anv6', name: 'Thai Chili Basil Fish', category: 'Asian Non Veg Starters', description: 'Pan-seared fish fillets infused with fresh Thai basil and gentle red chilli heat.', diet: 'non-veg', priceText: '₹619', options: [{ label: 'Standard', price: 619 }] },
  { id: 'anv7', name: 'Panko Fried Prawns', category: 'Asian Non Veg Starters', description: 'Golden panko-fried prawns paired with a refined house-made dipping sauce.', diet: 'non-veg', priceText: '₹639', options: [{ label: 'Standard', price: 639 }] },
  { id: 'anv8', name: 'Signature Hot XO Prawns / Fish', category: 'Asian Non Veg Starters', description: 'Premium prawns or fish tossed in bold XO sauce with dried chillies, garlic, and shallots.', diet: 'non-veg', priceText: '₹659', options: [{ label: 'Prawns', price: 659 }, { label: 'Fish', price: 659 }] },

  // VEG INDIAN CURRY
  { id: 'vic1', name: 'Lahori Veg Chaap Masala', category: 'Veg Indian Curry', description: 'Tender soya chaap simmered in flavourful and spicy Lahori-style gravy.', diet: 'veg', priceText: '₹419', options: [{ label: 'Standard', price: 419 }] },
  { id: 'vic2', name: 'Veg Jalfrezi', category: 'Veg Indian Curry', description: 'Vibrant mix of fresh vegetables stir-fried with aromatic spices in a slightly tangy dish.', diet: 'veg', priceText: '₹429', options: [{ label: 'Standard', price: 429 }] },
  { id: 'vic3', name: 'Paneer Tikka Masala', category: 'Veg Indian Curry', description: 'Grilled marinated paneer, onions, and peppers tossed in a creamy tomato curry.', diet: 'veg', priceText: '₹439', options: [{ label: 'Standard', price: 439 }] },
  { id: 'vic4', name: 'Veg Nargisi Kofta', category: 'Veg Indian Curry', description: 'Exotic Mughlai dish pairing rich royal gravy with delicate vegetable mawa koftas.', diet: 'veg', priceText: '₹449', options: [{ label: 'Standard', price: 449 }] },
  { id: 'vic5', name: 'Nawaabi Paneer', category: 'Veg Indian Curry', description: 'Soft paneer cubes in a luxurious creamy gravy enriched with nuts, spices, and saffron.', diet: 'veg', priceText: '₹459', options: [{ label: 'Standard', price: 459 }] },
  { id: 'vic6', name: 'Lahori Paneer Kadhai', category: 'Veg Indian Curry', description: 'Soft paneer cubes in tomato-kaju gravy infused with aromatic herbs and whole spices.', diet: 'veg', priceText: '₹459', options: [{ label: 'Standard', price: 459 }] },
  { id: 'vic7', name: 'Paneer Pasanda', category: 'Veg Indian Curry', description: 'Succulent paneer slices stuffed with rich nuts and spices in creamy tomato-based gravy.', diet: 'veg', priceText: '₹469', options: [{ label: 'Standard', price: 469 }] },
  { id: 'vic8', name: 'Lababdar Malai Kofta', category: 'Veg Indian Curry', description: 'Soft creamy koftas made of khoya and paneer served in a luscious tomato gravy.', diet: 'veg', priceText: '₹479', options: [{ label: 'Standard', price: 479 }] },

  // NON VEG SALAN
  { id: 'nvs1', name: 'Murgh Mussallam', category: 'Non Veg Salan', description: 'Whole chicken marinated in spices, stuffed with eggs and cooked in rich saffron kheema gravy.', diet: 'non-veg', priceText: '₹499 / ₹849', options: [{ label: 'Half', price: 499 }, { label: 'Full (Whole)', price: 849 }] },
  { id: 'nvs2', name: 'Awadhi Kali Mirch Murgh / Ghosht', category: 'Non Veg Salan', description: 'A spicy rich preparation crafted with crushed peppercorn and char magaz. Must try!', diet: 'non-veg', priceText: '₹519 / ₹639', options: [{ label: 'Murgh', price: 519 }, { label: 'Ghosht', price: 639 }] },
  { id: 'nvs3', name: 'Murgh Tikka Masala', category: 'Non Veg Salan', description: 'Roasted chicken tikka tossed in a spiced velvety curry sauce.', diet: 'non-veg', priceText: '₹519', options: [{ label: 'Standard', price: 519 }] },
  { id: 'nvs4', name: 'Awadhi Korma Murgh / Ghosht', category: 'Non Veg Salan', description: 'Authentic fragrant korma made with fried kaju paste and caramelised onion curry.', diet: 'non-veg', priceText: '₹539 / ₹659', options: [{ label: 'Murgh', price: 539 }, { label: 'Ghosht', price: 659 }] },
  { id: 'nvs5', name: 'Murgh Changezi', category: 'Non Veg Salan', description: 'Rich, scrumptious Mughlai chicken curry whose heritage traces back to the royal Mughal court.', diet: 'non-veg', priceText: '₹549', options: [{ label: 'Standard', price: 549 }] },
  { id: 'nvs6', name: 'Zaffrani Murgh / Ghosht', category: 'Non Veg Salan', description: 'Royal delicacy marinated in yogurt, aromatic spices, and saffron, slow-cooked to perfection.', diet: 'non-veg', priceText: '₹579 / ₹639', options: [{ label: 'Murgh', price: 579 }, { label: 'Ghosht', price: 639 }] },
  { id: 'nvs7', name: 'Ghosht Kheema', category: 'Non Veg Salan', description: 'Flavourful minced mutton cooked with onions, tomatoes, fresh herbs, and royal spices.', diet: 'non-veg', priceText: '₹639', options: [{ label: 'Standard', price: 639 }] },
  { id: 'nvs8', name: 'Special Prawns Curry', category: 'Non Veg Salan', description: 'Succulent prawns simmered in aromatic coconut curry with coastal spices and tamarind.', diet: 'non-veg', priceText: '₹659', options: [{ label: 'Standard', price: 659 }] },
  { id: 'nvs9', name: 'Ghosht Nalli Nihari', category: 'Non Veg Salan', description: 'Slow-cooked mutton marrow curry originally savoured by Nawabs in the Mughal Empire.', diet: 'non-veg', priceText: '₹669', isSignature: true, options: [{ label: 'Standard', price: 669 }] },
  { id: 'nvs10', name: 'Signature Paya Masala', category: 'Non Veg Salan', description: 'Tender lamb trotters simmered for hours in spiced aromatic gravy until silky and rich.', diet: 'non-veg', priceText: '₹679', options: [{ label: 'Standard', price: 679 }] },
  { id: 'nvs11', name: 'Nawaabs Special Butter Chicken', category: 'Non Veg Salan', description: 'Tender tandoori chicken simmered in an extraordinarily creamy tomato butter sauce.', diet: 'non-veg', priceText: '₹399 / ₹699', options: [{ label: 'Half', price: 399 }, { label: 'Full', price: 699 }] },

  // TAWA
  { id: 'tw1', name: 'Anda Tawa Masala', category: 'Tawa', description: 'Dhaba-style egg masala crafted with onion-tomato gravy, grated eggs, and boiled eggs.', diet: 'egg', priceText: '₹399', options: [{ label: 'Standard', price: 399 }] },
  { id: 'tw2', name: 'Murgh Tawa', category: 'Tawa', description: 'Dry tawa gravy with chicken cooked in tangy spicy tomato masala with tamarind and ghee.', diet: 'non-veg', priceText: '₹499', options: [{ label: 'Standard', price: 499 }] },
  { id: 'tw3', name: 'Mutton Tawa', category: 'Tawa', description: 'Dry tawa mutton cooked slowly in tangy spicy tomato masala with tamarind and pure ghee.', diet: 'non-veg', priceText: '₹599', options: [{ label: 'Standard', price: 599 }] },
  { id: 'tw4', name: 'Bheja Masala', category: 'Tawa', description: 'Melt-in-mouth delicacy of tender lamb brain with caramelised onions, green chillies, and spices.', diet: 'non-veg', priceText: '₹629', options: [{ label: 'Standard', price: 629 }] },
  { id: 'tw5', name: 'Ghosht Kheema Gurda Masala', category: 'Tawa', description: 'Juicy minced mutton and tender goat kidneys slow-cooked in bold masala.', diet: 'non-veg', priceText: '₹649', options: [{ label: 'Standard', price: 649 }] },
  { id: 'tw6', name: 'Hare Masale ka Kheema', category: 'Tawa', description: 'Minced mutton slow-cooked with fresh coriander, mint, green chillies, and hand-ground spices.', diet: 'non-veg', priceText: '₹659', options: [{ label: 'Standard', price: 659 }] },
  { id: 'tw7', name: 'Kheema Kaleji Masala', category: 'Tawa', description: 'Rustic royal delicacy of goat kidneys and liver slow-cooked with hand-pounded spices.', diet: 'non-veg', priceText: '₹659', options: [{ label: 'Standard', price: 659 }] },

  // ASIAN MAIN COURSE
  { id: 'amc1', name: 'Schezwan Sauce', category: 'Asian Main Course', description: 'Bold fiery sauce crafted from red chillies, garlic, and soy with subtle smokiness.', diet: 'veg', priceText: '₹450 / ₹475 / ₹525', options: [{ label: 'Veg', price: 450 }, { label: 'Chicken', price: 475 }, { label: 'Prawn', price: 525 }] },
  { id: 'amc2', name: 'Black Bean Sauce', category: 'Asian Main Course', description: 'Savoury fermented black beans combined with garlic and aromatics for earthy richness.', diet: 'veg', priceText: '₹460 / ₹485 / ₹545', options: [{ label: 'Veg', price: 460 }, { label: 'Chicken', price: 485 }, { label: 'Prawn', price: 545 }] },
  { id: 'amc3', name: 'Mongolian Sauce', category: 'Asian Main Course', description: 'Sweet-savoury reduction with soy, ginger, and garlic with a glossy finish.', diet: 'veg', priceText: '₹470 / ₹495 / ₹555', options: [{ label: 'Veg', price: 470 }, { label: 'Chicken', price: 495 }, { label: 'Prawn', price: 555 }] },
  { id: 'amc4', name: 'Hunan Sauce', category: 'Asian Main Course', description: 'Piquant tangy sauce with fresh chillies, garlic, and aromatic spices.', diet: 'veg', priceText: '₹470 / ₹495 / ₹555', options: [{ label: 'Veg', price: 470 }, { label: 'Chicken', price: 495 }, { label: 'Prawn', price: 555 }] },
  { id: 'amc5', name: 'Red Thai Curry', category: 'Asian Main Course', description: 'Rich coconut-based curry infused with red chillies, lemongrass, and kaffir lime.', diet: 'veg', priceText: '₹475 / ₹525 / ₹595', image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.30_AM_a935b92c.jpeg', options: [{ label: 'Veg', price: 475 }, { label: 'Chicken', price: 525 }, { label: 'Prawn', price: 595 }] },
  { id: 'amc6', name: 'Green Thai Curry', category: 'Asian Main Course', description: 'Fragrant coconut curry with fresh green chillies, Thai basil, and coriander.', diet: 'veg', priceText: '₹485 / ₹535 / ₹605', options: [{ label: 'Veg', price: 485 }, { label: 'Chicken', price: 535 }, { label: 'Prawn', price: 605 }] },

  // NOODLES
  { id: 'nd1', name: 'Hakka Noodles', category: 'Noodles', description: 'Stir-fried noodles tossed with crisp vegetables and light soy-based seasoning.', diet: 'veg', priceText: '₹319 / ₹339 / ₹359 / ₹389', options: [{ label: 'Veg', price: 319 }, { label: 'Egg', price: 339 }, { label: 'Chicken', price: 359 }, { label: 'Prawn', price: 389 }] },
  { id: 'nd2', name: 'Burnt Garlic Noodles', category: 'Noodles', description: 'Wok-tossed noodles with aromatic burnt garlic, vegetables, and a touch of soy.', diet: 'veg', priceText: '₹329 / ₹349 / ₹369 / ₹399', options: [{ label: 'Veg', price: 329 }, { label: 'Egg', price: 349 }, { label: 'Chicken', price: 369 }, { label: 'Prawn', price: 399 }] },
  { id: 'nd3', name: 'Chilly Basil Noodles', category: 'Noodles', description: 'Stir-fried noodles with fresh chillies, fragrant basil, and crisp vegetables.', diet: 'veg', priceText: '₹339 / ₹359 / ₹379 / ₹409', options: [{ label: 'Veg', price: 339 }, { label: 'Egg', price: 359 }, { label: 'Chicken', price: 379 }, { label: 'Prawn', price: 409 }] },
  { id: 'nd4', name: 'Schezwan Noodles', category: 'Noodles', description: 'Flavourful spicy Indo-Chinese noodles tossed in house Schezwan sauce.', diet: 'veg', priceText: '₹329 / ₹349 / ₹369 / ₹399', options: [{ label: 'Veg', price: 329 }, { label: 'Egg', price: 349 }, { label: 'Chicken', price: 369 }, { label: 'Prawn', price: 399 }] },
  { id: 'nd5', name: 'Pan Fried Noodles', category: 'Noodles', description: 'Crispy fried noodles topped with savoury sauce and stir-fried vegetables or meat.', diet: 'veg', priceText: '₹419 / ₹459 / ₹519', options: [{ label: 'Veg', price: 419 }, { label: 'Chicken', price: 459 }, { label: 'Prawn', price: 519 }] },

  // CHINESE RICE
  { id: 'cr1', name: 'Classic Fried Rice (Classic / Schezwan)', category: 'Chinese Rice', description: 'Wok-tossed rice with crisp vegetables, scallions, and soy depth.', diet: 'veg', priceText: '₹309 / ₹329 / ₹349 / ₹379', options: [{ label: 'Veg', price: 309 }, { label: 'Egg', price: 329 }, { label: 'Chicken', price: 349 }, { label: 'Prawn', price: 379 }] },
  { id: 'cr2', name: 'Burnt Chilli Garlic Rice', category: 'Chinese Rice', description: 'Smoky wok-tossed rice infused with roasted garlic and red chillies.', diet: 'veg', priceText: '₹319 / ₹339 / ₹359 / ₹389', options: [{ label: 'Veg', price: 319 }, { label: 'Egg', price: 339 }, { label: 'Chicken', price: 359 }, { label: 'Prawn', price: 389 }] },
  { id: 'cr3', name: 'Kimchi Fried Rice', category: 'Chinese Rice', description: 'Seared with garlic, ginger, mushrooms, tangy kimchi, bean sprouts, and fluffy rice.', diet: 'veg', priceText: '₹329 / ₹349 / ₹369 / ₹399', options: [{ label: 'Veg', price: 329 }, { label: 'Egg', price: 349 }, { label: 'Chicken', price: 369 }, { label: 'Prawn', price: 399 }] },
  { id: 'cr4', name: 'Khao Pad Kaprow', category: 'Chinese Rice', description: 'Fragrant rice wok-tossed with Thai basil, vegetables, and aromatic seasonings.', diet: 'veg', priceText: '₹339 / ₹359 / ₹379 / ₹409', options: [{ label: 'Veg', price: 339 }, { label: 'Egg', price: 359 }, { label: 'Chicken', price: 379 }, { label: 'Prawn', price: 409 }] },
  { id: 'cr5', name: 'Thai Basil Fried Rice', category: 'Chinese Rice', description: 'Fragrant rice finished with fresh Thai basil, garlic, and crisp chillies.', diet: 'veg', priceText: '₹339 / ₹359 / ₹379 / ₹409', options: [{ label: 'Veg', price: 339 }, { label: 'Egg', price: 359 }, { label: 'Chicken', price: 379 }, { label: 'Prawn', price: 409 }] },
  { id: 'cr6', name: 'Pot Rice', category: 'Chinese Rice', description: 'Classic one-pot rice preparation slow-finished inside a traditional clay pot.', diet: 'veg', priceText: '₹459 / ₹499 / ₹549', options: [{ label: 'Veg', price: 459 }, { label: 'Chicken', price: 499 }, { label: 'Prawn', price: 549 }] },

  // BIRYANI
  { id: 'b1', name: 'Veg Biryani', category: 'Biryani', description: 'Aromatic basmati rice layered with fresh vegetables and royal spices, served with raita.', diet: 'veg', priceText: '₹299 / ₹399', options: [{ label: 'Half', price: 299 }, { label: 'Full', price: 399 }] },
  { id: 'b2', name: 'Egg Biryani', category: 'Biryani', description: 'Fragrant basmati rice layered with spiced egg masala and cooked in dum method.', diet: 'egg', priceText: '₹319 / ₹439', options: [{ label: 'Half', price: 319 }, { label: 'Full', price: 439 }] },
  { id: 'b3', name: 'Paneer Tikka Biryani', category: 'Biryani', description: 'Tandoor-grilled marinated paneer layered with fragrant dum-cooked basmati.', diet: 'veg', priceText: '₹339 / ₹459', options: [{ label: 'Half', price: 339 }, { label: 'Full', price: 459 }] },
  { id: 'b4', name: 'Chicken Dum Phukt Biryani', category: 'Biryani', description: 'Classic mild, aromatic Lucknowi chicken biryani slow-cooked under sealed dum.', diet: 'non-veg', priceText: '₹369 / ₹549', options: [{ label: 'Half', price: 369 }, { label: 'Full', price: 549 }] },
  { id: 'b5', name: 'Chicken Tikka Biryani', category: 'Biryani', description: 'Spicy, flavourful boneless chicken tikka masala layered inside long-grain biryani rice.', diet: 'non-veg', priceText: '₹389 / ₹589', options: [{ label: 'Half', price: 389 }, { label: 'Full', price: 589 }] },
  { id: 'b6', name: 'Lucknowi Prawns Biryani', category: 'Biryani', description: 'Juicy prawns delicately spiced with saffron, kewra, and hand-pounded Awadhi masalas.', diet: 'non-veg', priceText: '₹449 / ₹629', image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.31_AM__1__cbee6169.jpeg', options: [{ label: 'Half', price: 449 }, { label: 'Full', price: 629 }] },
  { id: 'b7', name: 'Awadhi Mutton Biryani', category: 'Biryani', description: 'Fragrant layers of saffron biryani rice centered with juicy, tender bone-in mutton.', diet: 'non-veg', priceText: '₹459 / ₹629', isSignature: true, options: [{ label: 'Half', price: 459 }, { label: 'Full', price: 629 }] },
  { id: 'b8', name: 'Mutton Boti Biryani', category: 'Biryani', description: 'Succulent boneless mutton boti layered into aromatic saffron rice and royal masalas.', diet: 'non-veg', priceText: '₹499 / ₹659', options: [{ label: 'Half', price: 499 }, { label: 'Full', price: 659 }] },

  // RICE
  { id: 'rc1', name: 'Steamed Rice', category: 'Rice', description: 'Fluffy aged long-grain basmati rice.', diet: 'veg', priceText: '₹199', options: [{ label: 'Standard', price: 199 }] },
  { id: 'rc2', name: 'Zeera Rice', category: 'Rice', description: 'Fragrant basmati tempered with roasted cumin seeds and ghee.', diet: 'veg', priceText: '₹219', image: '/assets/aistudio/WhatsApp_Image_2026-12-19_at_1.22.31_AM__2__749f3c6c.jpeg', options: [{ label: 'Standard', price: 219 }] },
  { id: 'rc3', name: 'Dal Khichdi', category: 'Rice', description: 'Wholesome comforting one-pot blend of lentils, rice, and gentle ghee tempering.', diet: 'veg', priceText: '₹349', options: [{ label: 'Standard', price: 349 }] },

  // DAL
  { id: 'dl1', name: 'Dal Tadka', category: 'Dal', description: 'Thick lentil curry enriched with a tempering of whole chillies and spices in ghee.', diet: 'veg', priceText: '₹299', options: [{ label: 'Standard', price: 299 }] },
  { id: 'dl2', name: 'Dal Makhani', category: 'Dal', description: 'Slow-simmered whole black lentils finished rich and creamy with butter and cream.', diet: 'veg', priceText: '₹399', options: [{ label: 'Standard', price: 399 }] },
  { id: 'dl3', name: 'Dal Ghosht', category: 'Dal', description: 'Flavourful lentil stew slow-cooked with succulent goat meat.', diet: 'non-veg', priceText: '₹589', options: [{ label: 'Standard', price: 589 }] },

  // BREADS
  { id: 'br1', name: 'Roti', category: 'Breads', description: 'Whole-wheat clay oven roti (+₹10 with butter).', diet: 'veg', priceText: '₹29', options: [{ label: 'Plain', price: 29 }, { label: 'Butter', price: 39 }] },
  { id: 'br2', name: 'Roomali Roti', category: 'Breads', description: 'Paper-thin handkerchief bread tossed fresh over an inverted dome griddle.', diet: 'veg', priceText: '₹39', options: [{ label: 'Plain', price: 39 }, { label: 'Butter', price: 49 }] },
  { id: 'br3', name: 'Naan', category: 'Breads', description: 'Soft leavened tandoor bread (+₹10 with butter).', diet: 'veg', priceText: '₹49', options: [{ label: 'Plain', price: 49 }, { label: 'Butter', price: 59 }] },
  { id: 'br4', name: 'Ulta Tawa Paratha', category: 'Breads', description: 'Nawabi paratha cooked on an inverted griddle — subtly sweet, ideal with kormas and kebabs.', diet: 'veg', priceText: '₹59', options: [{ label: 'Plain', price: 59 }, { label: 'Butter', price: 69 }] },
  { id: 'br5', name: 'Laccha Paratha', category: 'Breads', description: 'Crisp multi-layered flaky whole wheat paratha.', diet: 'veg', priceText: '₹79', options: [{ label: 'Plain', price: 79 }, { label: 'Butter', price: 89 }] },
  { id: 'br6', name: 'Garlic Naan', category: 'Breads', description: 'Tandoor-blistered naan brushed with roasted garlic and cilantro.', diet: 'veg', priceText: '₹89', options: [{ label: 'Plain', price: 89 }, { label: 'Butter', price: 99 }] },
  { id: 'br7', name: 'Cheese Naan', category: 'Breads', description: 'Warm tandoori naan generously stuffed with melted cheese.', diet: 'veg', priceText: '₹99', options: [{ label: 'Standard', price: 99 }] },
  { id: 'br8', name: 'Sundried Tomato and Olives Naan', category: 'Breads', description: 'Artisanal naan baked with sundried tomatoes and brine olives.', diet: 'veg', priceText: '₹129', options: [{ label: 'Standard', price: 129 }] },

  // SIDES
  { id: 'sd1', name: 'Papad (2 pcs)', category: 'Sides', description: 'Crisp roasted or fried lentil wafers.', diet: 'veg', priceText: '₹99', options: [{ label: 'Standard', price: 99 }] },
  { id: 'sd2', name: 'Biryani Raita / Mix Veg Raita', category: 'Sides', description: 'Chilled spiced yogurt crafted to balance rich biryani and salans.', diet: 'veg', priceText: '₹109 / ₹149', options: [{ label: 'Biryani Raita', price: 109 }, { label: 'Mix Veg Raita', price: 149 }] },
  { id: 'sd3', name: 'Green Salad', category: 'Sides', description: 'Fresh seasonal sliced garden greens with lemon.', diet: 'veg', priceText: '₹199', options: [{ label: 'Standard', price: 199 }] },
  { id: 'sd4', name: 'Boondi Raita', category: 'Sides', description: 'Whipped curd folded with crisp gram-flour pearls and roasted cumin.', diet: 'veg', priceText: '₹199', options: [{ label: 'Standard', price: 199 }] },

  // DESSERT
  { id: 'ds1', name: 'Nawaabs Signature Kulfi', category: 'Dessert', description: 'Traditional slow-reduced royal frozen dessert in Malai, Pista, or Mango.', diet: 'veg', priceText: '₹149 / ₹159 / ₹169', options: [{ label: 'Malai', price: 149 }, { label: 'Pista', price: 159 }, { label: 'Mango', price: 169 }] },
  { id: 'ds2', name: 'Gulab Jamun (2 pcs)', category: 'Dessert', description: 'Soft khoya dumplings steeped in saffron, cardamom, and rose-water syrup.', diet: 'veg', priceText: '₹199', options: [{ label: '2 pcs', price: 199 }] },
  { id: 'ds3', name: 'Firni', category: 'Dessert', description: 'Rich creamy slow-cooked ground rice pudding infused with royal aromatic essence.', diet: 'veg', priceText: '₹249', options: [{ label: 'Standard', price: 249 }] },
  { id: 'ds4', name: 'Shahi Tukda', category: 'Dessert', description: 'Royal Mughlai crisp-fried bread soaked in saffron syrup, topped with rich rabri and nuts.', diet: 'veg', priceText: '₹299', options: [{ label: 'Standard', price: 299 }] },
  { id: 'ds5', name: 'Caramel Custard', category: 'Dessert', description: 'Classic silky baked custard crowned with golden caramel sauce.', diet: 'egg', priceText: '₹319', options: [{ label: 'Standard', price: 319 }] },
  { id: 'ds6', name: 'Banh Gan (Coconut Creme Caramel)', category: 'Dessert', description: 'Velvety coconut-infused creme caramel finished with dark golden sugar glaze.', diet: 'egg', priceText: '₹389', options: [{ label: 'Standard', price: 389 }] },

  // BEVERAGES
  { id: 'bv1', name: 'Fresh Lime Soda', category: 'Beverages', description: 'Chilled sweet, salted, or mixed lime cooler.', diet: 'veg', priceText: '₹149', options: [{ label: 'Standard', price: 149 }] },
  { id: 'bv2', name: 'Sweet Lassi', category: 'Beverages', description: 'Thick churned yogurt cooler finished with cardamom.', diet: 'veg', priceText: '₹149', options: [{ label: 'Standard', price: 149 }] },
  { id: 'bv3', name: 'Masala Coke', category: 'Beverages', description: 'Classic fizz spiked with house chaat masala and lime.', diet: 'veg', priceText: '₹159', options: [{ label: 'Standard', price: 159 }] },
  { id: 'bv4', name: 'Special Nawaabs Thandai', category: 'Beverages', description: 'Chilled almond-saffron milk steeped with rose petals and royal spices.', diet: 'veg', priceText: '₹159', options: [{ label: 'Standard', price: 159 }] },
  { id: 'bv5', name: 'Shikanji', category: 'Beverages', description: 'Traditional spiced Indian lemonade served ice-cold.', diet: 'veg', priceText: '₹169', options: [{ label: 'Standard', price: 169 }] },
  { id: 'bv6', name: 'Kala Khatta Mojito', category: 'Beverages', description: 'Tangy jamun reduction muddled with mint and sparkling fizz.', diet: 'veg', priceText: '₹169', options: [{ label: 'Standard', price: 169 }] },
  { id: 'bv7', name: 'Spicy Guava', category: 'Beverages', description: 'Pink guava mocktail rimmed with tangy red chilli salt.', diet: 'veg', priceText: '₹199', options: [{ label: 'Standard', price: 199 }] },
  { id: 'bv8', name: 'Masala Orange', category: 'Beverages', description: 'Zesty orange refresher balanced with roasted spices.', diet: 'veg', priceText: '₹199', options: [{ label: 'Standard', price: 199 }] },
  { id: 'bv9', name: 'Mineral Water', category: 'Beverages', description: 'Served at MRP.', diet: 'veg', priceText: 'MRP', isMrp: true, options: [] },
  { id: 'bv10', name: 'Thums Up / Coke / Fanta / Sprite', category: 'Beverages', description: 'Served chilled at MRP.', diet: 'veg', priceText: 'MRP', isMrp: true, options: [] },
];

export const INITIAL_REVIEWS: GuestReview[] = [
  {
    id: 'rev-1',
    author: 'Nishi Mansuri',
    role: 'Local Guide · 31 reviews',
    rating: 5,
    dateLabel: '3 weeks ago',
    dishTried: 'Shami Kebabs & Prawns Biryani',
    comment:
      'Had a wonderful dining experience at The Nawaabs, Agra! We tried the Shami Kebabs, Prawns Biryani, along with chicken and mutton dishes. The food was flavourful and beautifully presented, with a lovely royal-inspired ambience.',
    source: 'Google Review',
    createdAt: '2026-11-27T18:00:00.000Z',
  },
  {
    id: 'rev-2',
    author: 'Abhishek Singh',
    role: 'Local Guide · 133 reviews',
    rating: 5,
    dateLabel: '1 month ago',
    dishTried: 'Kali Mirch Chicken & Murgh Changezi',
    comment:
      'Excellent service, the staff is very professional and made excellent recommendations. The pepper chicken and chicken changezi are a must must try. Afghani chicken is too good. Everything goes great with the tandoori roti.',
    source: 'Google Review',
    createdAt: '2026-11-18T19:00:00.000Z',
  },
  {
    id: 'rev-3',
    author: 'Jasmine Singh',
    role: 'Local Guide · 34 reviews',
    rating: 5,
    dateLabel: '2 months ago',
    dishTried: 'Tundey Kebab & Mutton Tawa',
    comment:
      'We tried the tundey kebab, dynamite prawns, Tawa mutton, and tawa parantha and all the dishes were excellent. The mutton was extremely soft, fell off the bone, and richly seasoned without being overpowering.',
    source: 'Google Review',
    createdAt: '2026-10-18T20:00:00.000Z',
  },
  {
    id: 'rev-4',
    author: 'Chirag',
    role: 'Local Guide · 418 reviews',
    rating: 5,
    dateLabel: '9 months ago',
    dishTried: 'Mutton Seekh Kebab & Mutton Biryani',
    comment:
      'The Mutton Seekh Kebabs here are a revelation—perfectly seasoned, smoky, and melt-in-your-mouth tender. But the real star was the Mutton Biryani; the meat was succulent, rice incredibly fragrant, and spice balance spot on.',
    source: 'Google Review',
    createdAt: '2026-03-18T20:30:00.000Z',
  },
  {
    id: 'rev-5',
    author: 'Hannah Lewandowski',
    role: 'Local Guide · 50 reviews',
    rating: 5,
    dateLabel: '1 month ago',
    dishTried: 'Chef Recommended Spread',
    comment:
      'Exceptional service provided by the staff. The waiters helped us with food selection and which breads would complement our choice. Delicious, served attentively, and very reasonably priced.',
    source: 'Google Review',
    createdAt: '2026-11-15T19:15:00.000Z',
  },
  {
    id: 'rev-6',
    author: 'Khushbu Kumari',
    role: 'Local Guide · 108 reviews',
    rating: 5,
    dateLabel: '5 months ago',
    dishTried: 'Biryani & Galouti Kebabs',
    comment:
      'Nawaabs in Agra is a total gem, especially if you are craving seriously good biryani. Their biryani is on point—flavorful, aromatic, hits all the right notes. And the galouti kebabs are unbelievably smooth.',
    source: 'Google Review',
    createdAt: '2026-07-18T21:00:00.000Z',
  },
  {
    id: 'rev-7',
    author: 'Tereza Grebenarova',
    role: 'Local Guide · 169 reviews',
    rating: 5,
    dateLabel: '5 months ago',
    dishTried: 'Indian & Mocktail Selection',
    comment:
      'The place is very beautiful and stylish, staff is very nice and professional. Huge variety of Indian veg and non-veg options, plus Asian dishes and great mocktails. Everything was awesome!',
    source: 'Google Review',
    createdAt: '2026-07-12T18:30:00.000Z',
  },
  {
    id: 'rev-8',
    author: 'Shayna Ward',
    role: 'Local Guide · 24 reviews',
    rating: 5,
    dateLabel: '1 month ago',
    dishTried: 'Paneer Pasanda & Garlic Naan',
    comment:
      'Beautiful food! We had the Paneer Pasanda, rice, and a couple of different naan breads. Very friendly, efficient service and generous portion sizes.',
    source: 'Google Review',
    createdAt: '2026-11-12T13:30:00.000Z',
  },
];
