export const PHOTOGRAPHER = {
  name: 'David Allen',
  role: 'Wildlife Photographer',
  location: 'Olympic Peninsula, Washington',
  email: 'hello@davidallenwild.com',
  instagram: 'https://instagram.com/davidallenwild',
  behance: 'https://behance.net/davidallenwild',
  linkedin: 'https://linkedin.com/in/davidallenwild',
  avatar: './images/hero-base.jpg',
  aboutParagraphs: [
    'For the past eleven years, I have spent early mornings along cold rivers, meadows, and deep forests—photographing wild animals in their natural homes.',
    'My approach is simple: move slowly, respect the animal’s space, and wait for natural light and weather to tell the real story—never staged, never baited.',
    'Most frames begin hours before sunrise in waterproof waders or a quiet brush blind, listening to wind and water long before raising a lens.'
  ]
};

export const GALLERY_PHOTOS = [
  {
    id: 'grizzly-salmon-run',
    title: 'Morning by the River',
    species: 'Grizzly Bear',
    category: 'mammals',
    location: 'Katmai Coast, Alaska',
    image: './images/grizzly-bear.jpg',
    exif: '600mm · f/4.0 · 1/1250s · ISO 800',
    span: 'wide',
    caption: 'A brown bear pauses in the shallow river as morning fog lifts off the water.'
  },
  {
    id: 'golden-hour-cheetah',
    title: 'Lookout at Golden Hour',
    species: 'Cheetah',
    category: 'mammals',
    location: 'Savanna Reserve',
    image: './images/wildlife-featured.jpg',
    pos: 'center 18%',
    exif: '400mm · f/2.8 · 1/1600s · ISO 500',
    span: 'tall',
    caption: 'Warm sunset light catching the coat of a cheetah scanning the horizon from a fallen tree.'
  },
  {
    id: 'hawk-pine-landing',
    title: 'Landing on Pine',
    species: 'Red-Shouldered Hawk',
    category: 'birds',
    location: 'Cascade Foothills',
    image: './images/hawk-landing.jpg',
    exif: '500mm · f/4.0 · 1/2500s · ISO 640',
    span: 'standard',
    caption: 'Wings flared wide to brake gently onto fresh spring pine needles.'
  },
  {
    id: 'warbler-spring-larch',
    title: 'Spring Songbird',
    species: 'Chestnut-Sided Warbler',
    category: 'birds',
    location: 'Northern Woodlands',
    image: './images/warbler-hd.jpg',
    exif: '600mm · f/5.6 · 1/1000s · ISO 400',
    span: 'standard',
    caption: 'Resting quietly among bright green larch buds in soft overcast light.'
  },
  {
    id: 'forest-deer-light',
    title: 'Sunbeams in the Woods',
    species: 'Fallow Deer',
    category: 'mammals',
    location: 'Old-Growth Woodland',
    image: './images/forest-deer-rays.jpg',
    exif: '70-200mm · f/4.0 · 1/500s · ISO 640',
    span: 'wide',
    caption: 'Morning sunlight breaking through the canopy as a small herd crosses the clearing.'
  },
  {
    id: 'kingfisher-perch',
    title: 'Waiting for a Dive',
    species: 'Kingfisher',
    category: 'birds',
    location: 'Skagit River, WA',
    image: './images/kingfisher.jpg',
    exif: '600mm · f/5.6 · 1/2000s · ISO 1250',
    span: 'standard',
    caption: 'Perched on a quiet branch right above the fast-moving water.'
  },
  {
    id: 'great-grey-silent',
    title: 'Quiet Watch in the Pines',
    species: 'Great Grey Owl',
    category: 'birds',
    location: 'Blue Mountains, Oregon',
    image: './images/great-grey-owl.jpg',
    pos: 'center 18%',
    exif: '400mm · f/2.8 · 1/800s · ISO 1600',
    span: 'tall',
    caption: 'Listening for movement under the snow just before sunset.'
  },
  {
    id: 'fox-pine-branch',
    title: 'High on the Pine Limb',
    species: 'Red Fox',
    category: 'mammals',
    location: 'Temperate Pine Forest',
    image: './images/fox-branch.jpg',
    exif: '300mm · f/2.8 · 1/1000s · ISO 500',
    span: 'standard',
    caption: 'A curious young fox balancing along a mossy pine branch high above the trail.'
  },
  {
    id: 'dragonfly-reflection',
    title: 'Still Water Mirror',
    species: 'Emperor Dragonfly',
    category: 'macro',
    location: 'Lily Pond Marsh',
    image: './images/dragonfly-pond.jpg',
    exif: '180mm Macro · f/4.0 · 1/800s · ISO 320',
    span: 'standard',
    caption: 'Hovering just above calm pond water with a crisp reflection below.'
  },
  {
    id: 'sunset-takeoff',
    title: 'Takeoff at Dusk',
    species: 'Waterfowl',
    category: 'birds',
    location: 'Coastal Estuary',
    image: './images/sunset-waterfowl.png',
    exif: '500mm · f/4.0 · 1/2000s · ISO 800',
    span: 'standard',
    caption: 'Skimming across golden evening reflections as the sun dips low.'
  },
  {
    id: 'hedgehog-autumn-leaves',
    title: 'Through Autumn Leaves',
    species: 'Woodland Hedgehog',
    category: 'mammals',
    location: 'Forest Floor',
    image: './images/hedgehog-autumn.jpg',
    exif: '200mm · f/2.8 · 1/400s · ISO 640',
    span: 'standard',
    caption: 'Foraging quietly along crisp oak leaves at eye level.'
  },
  {
    id: 'meadow-hare-watch',
    title: 'Morning Meadow Watch',
    species: 'Brown Hare',
    category: 'mammals',
    location: 'Highland Meadow',
    image: './images/meadow-hare.png',
    pos: 'center 75%',
    exif: '400mm · f/2.8 · 1/1250s · ISO 320',
    span: 'standard',
    caption: 'Ears upright in tall meadow grass during the first quiet hour of daylight.'
  },
  {
    id: 'dewdrop-web',
    title: 'Morning Dew Geometry',
    species: 'Orb-Weaver Web',
    category: 'macro',
    location: 'Olympic Clearing',
    image: './images/dew-web.jpg',
    exif: '100mm Macro · f/5.6 · 1/320s · ISO 200',
    span: 'standard',
    caption: 'Hundreds of tiny morning mist droplets clinging to silk threads.'
  },
  {
    id: 'bald-eagle-glide',
    title: 'Soaring Over the Sound',
    species: 'Bald Eagle',
    category: 'birds',
    location: 'San Juan Islands, WA',
    image: './images/bald-eagle.jpg',
    exif: '500mm · f/4.0 · 1/3200s · ISO 640',
    span: 'standard',
    caption: 'Gliding on coastal wind currents with wings fully spread.'
  }
];

export const TECHNICAL_SKILLS = [
  {
    icon: 'aperture',
    title: 'Long-Distance Wildlife Shots',
    level: 'Camera Craft',
    detail: 'Using long zoom lenses to capture clear, sharp photos of wild animals from a safe, respectful distance.'
  },
  {
    icon: 'waves',
    title: 'Flowing Water & Mist',
    level: 'Natural Light',
    detail: 'Balancing camera settings in rain, fog, and low dawn light to keep rivers and forests looking natural.'
  },
  {
    icon: 'radio',
    title: 'Motion-Sensor Trail Cameras',
    level: 'Field Gear',
    detail: 'Setting up weatherproof remote cameras that automatically take photos when shy animals walk past.'
  },
  {
    icon: 'compass',
    title: 'Tracking & Staying Hidden',
    level: 'Field Skills',
    detail: 'Reading animal tracks, watching wind direction, and using natural cover so wildlife stays relaxed.'
  },
  {
    icon: 'sliders',
    title: 'Photo Editing & Printing',
    level: 'Finishing',
    detail: 'Carefully adjusting color and light so prints look true to life—never over-edited or artificial.'
  },
  {
    icon: 'map-pin',
    title: 'Location & Field Notes',
    level: 'Organization',
    detail: 'Keeping clean records of seasons, weather, and safe wildlife corridors for conservation groups.'
  }
];

export const PROJECTS = [
  {
    id: 'katmai-salmon-run',
    tag: 'Photo Essay · Alaska · Autumn',
    title: 'Katmai Salmon Run',
    description:
      'A multi-week river study following coastal brown bears through early morning fog as sockeye salmon return upstream—documented with long 600mm glass from across the gravel bar.',
    metrics: '24 selected prints · 600mm f/4',
    platformName: 'View on Behance',
    platformUrl: 'https://behance.net/davidallenwild',
    image: './images/grizzly-bear.jpg'
  },
  {
    id: 'golden-hour-predators',
    tag: 'Field Series · Savanna & Ridges',
    title: 'Golden Light Predators',
    description:
      'Capturing big cats, owls, and coastal raptors in the final twenty minutes of daylight when warm, low-angle sun brings wild coats and feathers to life without artificial lighting.',
    metrics: '18 featured plates · 400mm f/2.8',
    platformName: 'View on 500px',
    platformUrl: 'https://500px.com/p/davidallenwild',
    image: './images/wildlife-featured.jpg'
  },
  {
    id: 'hoh-watershed',
    tag: 'Conservation Story · Washington',
    title: 'Old-Growth River Corridors',
    description:
      'An ongoing visual archive created alongside Pacific Northwest watershed groups to protect mossy spruce habitat, elk calving meadows, and unobstructed river migration paths.',
    metrics: '6 rivers documented · 11 seasons',
    platformName: 'View on Instagram',
    platformUrl: 'https://instagram.com/davidallenwild',
    image: './images/forest-deer-rays.jpg'
  }
];
