const asset = (name: string) => `/figma-assets/${name}`

export const browseImages = [
  asset('054ef05afc396426c88e24c4e27e3d1d991c1a3b.png'),
  asset('2ac31ff7b7931db877f002a430f88d39364863ec.png'),
  asset('5c4f194bea2360cd6e8ec8d157369dadd27d19f0.png'),
  asset('6a0c7aaa79f43cd03ff628d0215c185abd9095ad.png'),
  asset('6a628b6ba17e86b6ee9e48ccc71abeea35eb345e.png'),
  asset('afc2a69278aa428a13f16cdd2fd724a7d6294024.png'),
] as const

export const homeFeedImages = {
  postA: asset('ed3379ec938b97eeddcba80b794e65824d657531.png'),
  postB: asset('1d547649ba5499024ff4c5b9a7318db4026b2582.png'),
} as const

export const myCafeImages = {
  kettle: asset('b1483c55ad00ed08cdbb825adab3b4d1f73a683d.png'),
  frenchPress: asset('aaba164cc411fbeeb91d7cfdf8f94e24c6a30dfb.png'),
  keurig: asset('2137362f734edb5700cde57ea12775871c796587.png'),
  oatMilk: asset('4b9a0bf0e6f1f53dd206276e0b48533598cab457.png'),
  sugar: asset('24d6ade5b4eb3c3ff9060bf4ca60c06de21119ad.png'),
  honey: asset('8121fe4f0505db4661302ee157eab7e633275a08.png'),
  cinnamon: asset('442cbe59dc497b1816570c8a8e01e5a2a82b0aa3.png'),
} as const
