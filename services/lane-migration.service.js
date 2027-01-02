/**
 * Development work by David Lane
 *
 * Historical gazetteer and migration flow graph builder for the Lane Family
 * 300-Year Migration Flow Map (1600–1907).
 */
import { getAllFamilyData } from './genealogy.service.js';

const MIN_YEAR = 1600;
const MAX_YEAR = 1907;

const NOISE_EXACT = new Set([
  'consumption',
  'the peace',
  'peace',
  'the church',
  'the congregational church',
  'congregational church',
  'church',
  'infancy',
  'unknown',
  'none',
  'unmarried',
  'single',
  'died young',
  'drowned',
  'killed',
  'war',
  'revolution',
  'thos',
  'thomas',
  'joseph',
  'john',
  'joshua',
  'josiah',
  'benjamin',
  'benj',
  'david',
  'moses',
  'james',
  'jas',
  'levi',
  'reuben',
  'samuel',
  'saml',
  'jacob',
  'eben',
  'ebenezer',
  'isaac',
  'william',
  'wm',
  'daniel',
  'danl',
  'jonathan',
  'nathaniel',
  'charles',
  'chas',
  'george',
  'geo',
  'mary',
  'sarah',
  'hannah',
  'abigail',
  'elizabeth',
  'eliz',
  'ruth',
  'nancy',
  'jeremiah',
  'ezekiel',
  'noah',
  'caleb',
  'stephen',
  'henry',
  'edward',
  'richard',
  'robert',
  'capt. aaron',
  'capt aaron',
  'aaron',
]);

/**
 * Curated canonical gazetteer covering Lane family colonial, New England,
 * Pennsylvania, Midwest, and Westward towns.
 */
const CANONICAL_PLACES = {
  // England
  'england': { name: 'England', state: 'UK', region: 'England', lat: 52.3555, lng: -1.1743, historicNote: 'Origins before the 17th-century Great Migration.' },
  'london-uk': { name: 'London, England', state: 'UK', region: 'England', lat: 51.5072, lng: -0.1276 },
  'rickmansworth-uk': { name: 'Rickmansworth, England', state: 'UK', region: 'England', lat: 51.6394, lng: -0.4682, historicNote: 'Ancestral Hertfordshire parish of Job Lane.' },

  // New Hampshire — Seacoast & Rockingham
  'hampton-nh': { name: 'Hampton, NH', state: 'NH', region: 'New Hampshire', lat: 42.9376, lng: -70.8389, historicNote: 'Early Lane stronghold; settled 1638 (then part of Massachusetts Bay).' },
  'hampton-falls-nh': { name: 'Hampton Falls, NH', state: 'NH', region: 'New Hampshire', lat: 42.9154, lng: -70.8651, historicNote: 'Set off from Hampton in 1726.' },
  'north-hampton-nh': { name: 'North Hampton, NH', state: 'NH', region: 'New Hampshire', lat: 42.9729, lng: -70.8245, historicNote: 'Set off from Hampton in 1742.' },
  'stratham-nh': { name: 'Stratham, NH', state: 'NH', region: 'New Hampshire', lat: 43.0229, lng: -70.9162, historicNote: 'Major 18th-century Lane center along Great Bay.' },
  'exeter-nh': { name: 'Exeter, NH', state: 'NH', region: 'New Hampshire', lat: 42.9814, lng: -70.9478 },
  'rye-nh': { name: 'Rye, NH', state: 'NH', region: 'New Hampshire', lat: 43.0126, lng: -70.7717 },
  'portsmouth-nh': { name: 'Portsmouth, NH', state: 'NH', region: 'New Hampshire', lat: 43.0718, lng: -70.7626 },
  'greenland-nh': { name: 'Greenland, NH', state: 'NH', region: 'New Hampshire', lat: 43.0365, lng: -70.8323 },
  'kensington-nh': { name: 'Kensington, NH', state: 'NH', region: 'New Hampshire', lat: 42.9276, lng: -70.9437 },
  'seabrook-nh': { name: 'Seabrook, NH', state: 'NH', region: 'New Hampshire', lat: 42.894, lng: -70.8712 },
  'newfields-nh': { name: 'Newfields (South Newmarket), NH', state: 'NH', region: 'New Hampshire', lat: 43.0384, lng: -70.9428, historicNote: 'Known as South Newmarket until 1895.' },
  'newmarket-nh': { name: 'Newmarket, NH', state: 'NH', region: 'New Hampshire', lat: 43.0815, lng: -70.9351 },
  'epping-nh': { name: 'Epping, NH', state: 'NH', region: 'New Hampshire', lat: 43.0334, lng: -71.0748 },
  'raymond-nh': { name: 'Raymond, NH', state: 'NH', region: 'New Hampshire', lat: 43.0365, lng: -71.1834 },
  'candia-nh': { name: 'Candia, NH', state: 'NH', region: 'New Hampshire', lat: 43.0637, lng: -71.3078 },
  'chester-nh': { name: 'Chester, NH', state: 'NH', region: 'New Hampshire', lat: 42.957, lng: -71.2572, historicNote: 'Inland expansion hub from Rye & Hampton families.' },
  'deerfield-nh': { name: 'Deerfield, NH', state: 'NH', region: 'New Hampshire', lat: 43.1415, lng: -71.2192 },
  'nottingham-nh': { name: 'Nottingham, NH', state: 'NH', region: 'New Hampshire', lat: 43.1129, lng: -71.0978 },
  'fremont-nh': { name: 'Fremont (Poplin), NH', state: 'NH', region: 'New Hampshire', lat: 42.9901, lng: -71.1409, historicNote: 'Chartered as Poplin in 1764; renamed Fremont in 1854.' },
  'kingston-nh': { name: 'Kingston, NH', state: 'NH', region: 'New Hampshire', lat: 42.9365, lng: -71.0537 },
  'east-kingston-nh': { name: 'East Kingston, NH', state: 'NH', region: 'New Hampshire', lat: 42.927, lng: -71.0156 },
  'danville-nh': { name: 'Danville, NH', state: 'NH', region: 'New Hampshire', lat: 42.9129, lng: -71.1237, historicNote: 'Known as Hawke until 1836.' },
  'sandown-nh': { name: 'Sandown, NH', state: 'NH', region: 'New Hampshire', lat: 42.9284, lng: -71.1881 },
  'brentwood-nh': { name: 'Brentwood, NH', state: 'NH', region: 'New Hampshire', lat: 42.9762, lng: -71.0512 },
  'londonderry-nh': { name: 'Londonderry, NH', state: 'NH', region: 'New Hampshire', lat: 42.8651, lng: -71.3739 },
  'derry-nh': { name: 'Derry, NH', state: 'NH', region: 'New Hampshire', lat: 42.8806, lng: -71.3273 },
  'salem-nh': { name: 'Salem, NH', state: 'NH', region: 'New Hampshire', lat: 42.7886, lng: -71.2009 },
  'newcastle-nh': { name: 'New Castle, NH', state: 'NH', region: 'New Hampshire', lat: 43.0731, lng: -70.7159 },
  'auburn-nh': { name: 'Auburn, NH', state: 'NH', region: 'New Hampshire', lat: 43.0031, lng: -71.3489 },
  'hampstead-nh': { name: 'Hampstead, NH', state: 'NH', region: 'New Hampshire', lat: 42.8745, lng: -71.1812 },
  'northwood-nh': { name: 'Northwood, NH', state: 'NH', region: 'New Hampshire', lat: 43.2045, lng: -71.1965 },

  // New Hampshire — Merrimack, Belknap, Strafford & Inland
  'pittsfield-nh': { name: 'Pittsfield, NH', state: 'NH', region: 'New Hampshire', lat: 43.3048, lng: -71.3278 },
  'chichester-nh': { name: 'Chichester, NH', state: 'NH', region: 'New Hampshire', lat: 43.2498, lng: -71.3992 },
  'epsom-nh': { name: 'Epsom, NH', state: 'NH', region: 'New Hampshire', lat: 43.2267, lng: -71.3578 },
  'loudon-nh': { name: 'Loudon, NH', state: 'NH', region: 'New Hampshire', lat: 43.2854, lng: -71.4648 },
  'concord-nh': { name: 'Concord, NH', state: 'NH', region: 'New Hampshire', lat: 43.2081, lng: -71.5376 },
  'canterbury-nh': { name: 'Canterbury, NH', state: 'NH', region: 'New Hampshire', lat: 43.3387, lng: -71.5648 },
  'sanbornton-nh': { name: 'Sanbornton, NH', state: 'NH', region: 'New Hampshire', lat: 43.4884, lng: -71.5842 },
  'laconia-nh': { name: 'Laconia, NH', state: 'NH', region: 'New Hampshire', lat: 43.5279, lng: -71.4704 },
  'gilmanton-nh': { name: 'Gilmanton, NH', state: 'NH', region: 'New Hampshire', lat: 43.4215, lng: -71.4048 },
  'meredith-nh': { name: 'Meredith, NH', state: 'NH', region: 'New Hampshire', lat: 43.6576, lng: -71.5004 },
  'manchester-nh': { name: 'Manchester, NH', state: 'NH', region: 'New Hampshire', lat: 42.9956, lng: -71.4548 },
  'dover-nh': { name: 'Dover, NH', state: 'NH', region: 'New Hampshire', lat: 43.1979, lng: -70.8737 },
  'durham-nh': { name: 'Durham, NH', state: 'NH', region: 'New Hampshire', lat: 43.134, lng: -70.9264 },
  'rochester-nh': { name: 'Rochester, NH', state: 'NH', region: 'New Hampshire', lat: 43.3045, lng: -70.9756 },
  'salmon-falls-nh': { name: 'Rollinsford (Salmon Falls), NH', state: 'NH', region: 'New Hampshire', lat: 43.2312, lng: -70.8184 },
  'nashua-nh': { name: 'Nashua, NH', state: 'NH', region: 'New Hampshire', lat: 42.7654, lng: -71.4676 },
  'hollis-nh': { name: 'Hollis, NH', state: 'NH', region: 'New Hampshire', lat: 42.7434, lng: -71.5917 },
  'keene-nh': { name: 'Keene, NH', state: 'NH', region: 'New Hampshire', lat: 42.9337, lng: -72.2781 },
  'winchester-nh': { name: 'Winchester, NH', state: 'NH', region: 'New Hampshire', lat: 42.7734, lng: -72.382 },
  'swanzey-nh': { name: 'Swanzey, NH', state: 'NH', region: 'New Hampshire', lat: 42.8684, lng: -72.2817 },
  'claremont-nh': { name: 'Claremont, NH', state: 'NH', region: 'New Hampshire', lat: 43.3767, lng: -72.3468 },
  'newport-nh': { name: 'Newport, NH', state: 'NH', region: 'New Hampshire', lat: 43.3654, lng: -72.1734 },
  'hanover-nh': { name: 'Hanover, NH', state: 'NH', region: 'New Hampshire', lat: 43.7022, lng: -72.2896 },
  'lebanon-nh': { name: 'Lebanon, NH', state: 'NH', region: 'New Hampshire', lat: 43.6423, lng: -72.2518 },
  'plainfield-nh': { name: 'Plainfield, NH', state: 'NH', region: 'New Hampshire', lat: 43.5337, lng: -72.3534 },
  'wakefield-nh': { name: 'Wakefield, NH', state: 'NH', region: 'New Hampshire', lat: 43.5687, lng: -71.0281 },
  'franklin-nh': { name: 'Franklin, NH', state: 'NH', region: 'New Hampshire', lat: 43.4442, lng: -71.6473 },
  'tilton-nh': { name: 'Tilton, NH', state: 'NH', region: 'New Hampshire', lat: 43.4426, lng: -71.5892 },
  'wolfeboro-nh': { name: 'Wolfeboro, NH', state: 'NH', region: 'New Hampshire', lat: 43.5845, lng: -71.21 },
  'lancaster-nh': { name: 'Lancaster, NH', state: 'NH', region: 'New Hampshire', lat: 44.4889, lng: -71.5692 },
  'plymouth-nh': { name: 'Plymouth, NH', state: 'NH', region: 'New Hampshire', lat: 43.757, lng: -71.6881 },
  'barnstead-nh': { name: 'Barnstead, NH', state: 'NH', region: 'New Hampshire', lat: 43.337, lng: -71.2698 },
  'barrington-nh': { name: 'Barrington, NH', state: 'NH', region: 'New Hampshire', lat: 43.2134, lng: -71.0456 },
  'strafford-nh': { name: 'Strafford, NH', state: 'NH', region: 'New Hampshire', lat: 43.2681, lng: -71.1326 },
  'lee-nh': { name: 'Lee, NH', state: 'NH', region: 'New Hampshire', lat: 43.1223, lng: -71.0156 },
  'pembroke-nh': { name: 'Pembroke, NH', state: 'NH', region: 'New Hampshire', lat: 43.1481, lng: -71.4581 },
  'hooksett-nh': { name: 'Hooksett, NH', state: 'NH', region: 'New Hampshire', lat: 43.097, lng: -71.4631 },
  'bow-nh': { name: 'Bow, NH', state: 'NH', region: 'New Hampshire', lat: 43.1287, lng: -71.5398 },
  'hopkinton-nh': { name: 'Hopkinton, NH', state: 'NH', region: 'New Hampshire', lat: 43.1904, lng: -71.6731 },
  'weare-nh': { name: 'Weare, NH', state: 'NH', region: 'New Hampshire', lat: 43.0956, lng: -71.7306 },
  'goffstown-nh': { name: 'Goffstown, NH', state: 'NH', region: 'New Hampshire', lat: 43.0201, lng: -71.6003 },
  'milford-nh': { name: 'Milford, NH', state: 'NH', region: 'New Hampshire', lat: 42.8354, lng: -71.6487 },
  'amherst-nh': { name: 'Amherst, NH', state: 'NH', region: 'New Hampshire', lat: 42.8615, lng: -71.6251 },
  'bedford-nh': { name: 'Bedford, NH', state: 'NH', region: 'New Hampshire', lat: 42.9465, lng: -71.5159 },
  'alton-nh': { name: 'Alton, NH', state: 'NH', region: 'New Hampshire', lat: 43.4551, lng: -71.2206 },
  'belmont-nh': { name: 'Belmont, NH', state: 'NH', region: 'New Hampshire', lat: 43.4445, lng: -71.4773 },
  'northfield-nh': { name: 'Northfield, NH', state: 'NH', region: 'New Hampshire', lat: 43.437, lng: -71.5928 },
  'boscawen-nh': { name: 'Boscawen, NH', state: 'NH', region: 'New Hampshire', lat: 43.3145, lng: -71.622 },
  'somersworth-nh': { name: 'Somersworth, NH', state: 'NH', region: 'New Hampshire', lat: 43.2617, lng: -70.8653 },
  'farmington-nh': { name: 'Farmington, NH', state: 'NH', region: 'New Hampshire', lat: 43.3892, lng: -71.0642 },
  'bristol-nh': { name: 'Bristol, NH', state: 'NH', region: 'New Hampshire', lat: 43.5917, lng: -71.7376 },
  'andover-nh': { name: 'Andover, NH', state: 'NH', region: 'New Hampshire', lat: 43.4359, lng: -71.8165 },
  'conway-nh': { name: 'Conway, NH', state: 'NH', region: 'New Hampshire', lat: 43.9792, lng: -71.1204 },
  'ossipee-nh': { name: 'Ossipee, NH', state: 'NH', region: 'New Hampshire', lat: 43.6881, lng: -71.1165 },
  'littleton-nh': { name: 'Littleton, NH', state: 'NH', region: 'New Hampshire', lat: 44.3062, lng: -71.7701 },

  // Massachusetts
  'boston-ma': { name: 'Boston, MA', state: 'MA', region: 'Massachusetts', lat: 42.3601, lng: -71.0589, historicNote: 'Colonial anchor of William Lane of Boston (1650s).' },
  'charlestown-ma': { name: 'Charlestown, MA', state: 'MA', region: 'Massachusetts', lat: 42.3782, lng: -71.0602 },
  'revere-ma': { name: 'Revere (North Chelsea), MA', state: 'MA', region: 'Massachusetts', lat: 42.4084, lng: -71.012, historicNote: 'Named North Chelsea from 1846 until 1871.' },
  'dorchester-ma': { name: 'Dorchester, MA', state: 'MA', region: 'Massachusetts', lat: 42.3016, lng: -71.0676, historicNote: 'Vol. II Lane Genealogies anchor.' },
  'cambridge-ma': { name: 'Cambridge, MA', state: 'MA', region: 'Massachusetts', lat: 42.3736, lng: -71.1097 },
  'salem-ma': { name: 'Salem, MA', state: 'MA', region: 'Massachusetts', lat: 42.5195, lng: -70.8967 },
  'lynn-ma': { name: 'Lynn, MA', state: 'MA', region: 'Massachusetts', lat: 42.4668, lng: -70.9495 },
  'beverly-ma': { name: 'Beverly, MA', state: 'MA', region: 'Massachusetts', lat: 42.5584, lng: -70.8801 },
  'gloucester-ma': { name: 'Gloucester, MA', state: 'MA', region: 'Massachusetts', lat: 42.6159, lng: -70.662 },
  'newbury-ma': { name: 'Newbury, MA', state: 'MA', region: 'Massachusetts', lat: 42.7759, lng: -70.8706 },
  'newburyport-ma': { name: 'Newburyport, MA', state: 'MA', region: 'Massachusetts', lat: 42.8126, lng: -70.8773 },
  'amesbury-ma': { name: 'Amesbury, MA', state: 'MA', region: 'Massachusetts', lat: 42.8584, lng: -70.93 },
  'salisbury-ma': { name: 'Salisbury, MA', state: 'MA', region: 'Massachusetts', lat: 42.8418, lng: -70.8606 },
  'haverhill-ma': { name: 'Haverhill, MA', state: 'MA', region: 'Massachusetts', lat: 42.7762, lng: -71.0773 },
  'lawrence-ma': { name: 'Lawrence, MA', state: 'MA', region: 'Massachusetts', lat: 42.707, lng: -71.1631 },
  'lowell-ma': { name: 'Lowell, MA', state: 'MA', region: 'Massachusetts', lat: 42.6334, lng: -71.3162, historicNote: '19th-century textile mill magnet for NH families.' },
  'bedford-ma': { name: 'Bedford, MA', state: 'MA', region: 'Massachusetts', lat: 42.4906, lng: -71.276 },
  'billerica-ma': { name: 'Billerica, MA', state: 'MA', region: 'Massachusetts', lat: 42.5584, lng: -71.2689 },
  'malden-ma': { name: 'Malden, MA', state: 'MA', region: 'Massachusetts', lat: 42.4251, lng: -71.0662 },
  'chelsea-ma': { name: 'Chelsea, MA', state: 'MA', region: 'Massachusetts', lat: 42.3918, lng: -71.0328 },
  'hadley-ma': { name: 'Hadley, MA', state: 'MA', region: 'Massachusetts', lat: 42.3401, lng: -72.5884 },
  'northampton-ma': { name: 'Northampton, MA', state: 'MA', region: 'Massachusetts', lat: 42.3251, lng: -72.6412 },
  'hingham-ma': { name: 'Hingham, MA', state: 'MA', region: 'Massachusetts', lat: 42.2418, lng: -70.8898 },
  'marshfield-ma': { name: 'Marshfield, MA', state: 'MA', region: 'Massachusetts', lat: 42.0918, lng: -70.7056 },
  'springfield-ma': { name: 'Springfield, MA', state: 'MA', region: 'Massachusetts', lat: 42.1015, lng: -72.5898 },
  'worcester-ma': { name: 'Worcester, MA', state: 'MA', region: 'Massachusetts', lat: 42.2626, lng: -71.8023 },
  'andover-ma': { name: 'Andover, MA', state: 'MA', region: 'Massachusetts', lat: 42.6583, lng: -71.1368 },
  'ipswich-ma': { name: 'Ipswich, MA', state: 'MA', region: 'Massachusetts', lat: 42.6793, lng: -70.8412 },
  'methuen-ma': { name: 'Methuen, MA', state: 'MA', region: 'Massachusetts', lat: 42.7262, lng: -71.1909 },
  'somerville-ma': { name: 'Somerville, MA', state: 'MA', region: 'Massachusetts', lat: 42.3876, lng: -71.0995 },
  'waltham-ma': { name: 'Waltham, MA', state: 'MA', region: 'Massachusetts', lat: 42.3765, lng: -71.2356 },
  'medford-ma': { name: 'Medford, MA', state: 'MA', region: 'Massachusetts', lat: 42.4184, lng: -71.1062 },

  // Maine
  'buxton-me': { name: 'Buxton, ME', state: 'ME', region: 'Maine', lat: 43.6523, lng: -70.5187, historicNote: 'Major Maine branch center from Vol. I.' },
  'saco-me': { name: 'Saco, ME', state: 'ME', region: 'Maine', lat: 43.5009, lng: -70.4428 },
  'cornville-me': { name: 'Cornville, ME', state: 'ME', region: 'Maine', lat: 44.8551, lng: -69.6712 },
  'skowhegan-me': { name: 'Skowhegan, ME', state: 'ME', region: 'Maine', lat: 44.7651, lng: -69.7192 },
  'mt-vernon-me': { name: 'Mount Vernon, ME', state: 'ME', region: 'Maine', lat: 44.5023, lng: -69.9881 },
  'hiram-me': { name: 'Hiram, ME', state: 'ME', region: 'Maine', lat: 43.8781, lng: -70.8026 },
  'frankfort-me': { name: 'Frankfort, ME', state: 'ME', region: 'Maine', lat: 44.6095, lng: -68.8759 },
  'portland-me': { name: 'Portland, ME', state: 'ME', region: 'Maine', lat: 43.6591, lng: -70.2568 },
  'biddeford-me': { name: 'Biddeford, ME', state: 'ME', region: 'Maine', lat: 43.4926, lng: -70.4534 },
  'york-me': { name: 'York, ME', state: 'ME', region: 'Maine', lat: 43.1618, lng: -70.6484 },
  'gorham-me': { name: 'Gorham, ME', state: 'ME', region: 'Maine', lat: 43.6795, lng: -70.4442 },
  'bangor-me': { name: 'Bangor, ME', state: 'ME', region: 'Maine', lat: 44.8016, lng: -68.7712 },
  'augusta-me': { name: 'Augusta, ME', state: 'ME', region: 'Maine', lat: 44.3106, lng: -69.7795 },
  'bath-me': { name: 'Bath, ME', state: 'ME', region: 'Maine', lat: 43.9106, lng: -69.8206 },
  'kittery-me': { name: 'Kittery, ME', state: 'ME', region: 'Maine', lat: 43.0884, lng: -70.7362 },
  'wells-me': { name: 'Wells, ME', state: 'ME', region: 'Maine', lat: 43.3223, lng: -70.5806 },
  'berwick-me': { name: 'Berwick, ME', state: 'ME', region: 'Maine', lat: 43.2662, lng: -70.8648 },
  'lewiston-me': { name: 'Lewiston, ME', state: 'ME', region: 'Maine', lat: 44.1004, lng: -70.2148 },

  // Connecticut & Vermont & Rhode Island
  'suffield-ct': { name: 'Suffield, CT', state: 'CT', region: 'Connecticut', lat: 41.9812, lng: -72.6512 },
  'wethersfield-ct': { name: 'Wethersfield, CT', state: 'CT', region: 'Connecticut', lat: 41.7143, lng: -72.6526 },
  'hartford-ct': { name: 'Hartford, CT', state: 'CT', region: 'Connecticut', lat: 41.7658, lng: -72.6734 },
  'new-haven-ct': { name: 'New Haven, CT', state: 'CT', region: 'Connecticut', lat: 41.3083, lng: -72.9279 },
  'killingworth-ct': { name: 'Killingworth, CT', state: 'CT', region: 'Connecticut', lat: 41.3587, lng: -72.564 },
  'bennington-vt': { name: 'Bennington, VT', state: 'VT', region: 'Vermont', lat: 42.8781, lng: -73.1968 },
  'wheelock-vt': { name: 'Wheelock, VT', state: 'VT', region: 'Vermont', lat: 44.5762, lng: -72.0837 },
  'newfane-vt': { name: 'Newfane, VT', state: 'VT', region: 'Vermont', lat: 42.9873, lng: -72.6565 },
  'barre-vt': { name: 'Barre, VT', state: 'VT', region: 'Vermont', lat: 44.197, lng: -72.502 },
  'burlington-vt': { name: 'Burlington, VT', state: 'VT', region: 'Vermont', lat: 44.4759, lng: -73.2121 },
  'brattleboro-vt': { name: 'Brattleboro, VT', state: 'VT', region: 'Vermont', lat: 42.8509, lng: -72.5579 },
  'montpelier-vt': { name: 'Montpelier, VT', state: 'VT', region: 'Vermont', lat: 44.2601, lng: -72.5754 },
  'providence-ri': { name: 'Providence, RI', state: 'RI', region: 'Rhode Island', lat: 41.824, lng: -71.4128 },

  // Mid-Atlantic
  'franklin-pa': { name: 'Franklin, PA', state: 'PA', region: 'Pennsylvania', lat: 41.3978, lng: -79.8314, historicNote: 'Major western migration branch from Stratham, NH.' },
  'philadelphia-pa': { name: 'Philadelphia, PA', state: 'PA', region: 'Pennsylvania', lat: 39.9526, lng: -75.1652 },
  'pittsburgh-pa': { name: 'Pittsburgh, PA', state: 'PA', region: 'Pennsylvania', lat: 40.4406, lng: -79.9959 },
  'new-york-ny': { name: 'New York, NY', state: 'NY', region: 'New York', lat: 40.7128, lng: -74.006 },
  'brooklyn-ny': { name: 'Brooklyn, NY', state: 'NY', region: 'New York', lat: 40.6782, lng: -73.9442 },
  'albany-ny': { name: 'Albany, NY', state: 'NY', region: 'New York', lat: 42.6526, lng: -73.7562 },
  'buffalo-ny': { name: 'Buffalo, NY', state: 'NY', region: 'New York', lat: 42.8864, lng: -78.8784 },
  'rochester-ny': { name: 'Rochester, NY', state: 'NY', region: 'New York', lat: 43.1566, lng: -77.6088 },
  'vineland-nj': { name: 'Vineland, NJ', state: 'NJ', region: 'New Jersey', lat: 39.4862, lng: -75.0257 },
  'washington-dc': { name: 'Washington, DC', state: 'DC', region: 'Mid-Atlantic', lat: 38.9072, lng: -77.0369, historicNote: 'Late-19th c. career hub (incl. Jonathan Homer Lane).' },
  'martinsburg-wv': { name: 'Martinsburg, WV', state: 'WV', region: 'Mid-Atlantic', lat: 39.4562, lng: -77.9639 },

  // Midwest & Westward Frontier
  'chicago-il': { name: 'Chicago, IL', state: 'IL', region: 'Midwest', lat: 41.8781, lng: -87.6298 },
  'minneapolis-mn': { name: 'Minneapolis, MN', state: 'MN', region: 'Midwest', lat: 44.9778, lng: -93.265 },
  'cleveland-oh': { name: 'Cleveland, OH', state: 'OH', region: 'Midwest', lat: 41.4993, lng: -81.6944 },
  'cincinnati-oh': { name: 'Cincinnati, OH', state: 'OH', region: 'Midwest', lat: 39.1031, lng: -84.512 },
  'detroit-mi': { name: 'Detroit, MI', state: 'MI', region: 'Midwest', lat: 42.3314, lng: -83.0458 },
  'milwaukee-wi': { name: 'Milwaukee, WI', state: 'WI', region: 'Midwest', lat: 43.0389, lng: -87.9065 },
  'st-louis-mo': { name: 'St. Louis, MO', state: 'MO', region: 'Midwest', lat: 38.627, lng: -90.1994 },
  'omaha-ne': { name: 'Omaha, NE', state: 'NE', region: 'Midwest', lat: 41.2565, lng: -95.9345 },
  'san-francisco-ca': { name: 'San Francisco, CA', state: 'CA', region: 'West', lat: 37.7749, lng: -122.4194 },
  'mojave-ca': { name: 'Mojave / Lane’s Crossing, CA', state: 'CA', region: 'West', lat: 34.5362, lng: -117.2912, historicNote: "Captain Aaron G. Lane's crossing on the Mojave River (1858)." },
  'los-angeles-ca': { name: 'Los Angeles, CA', state: 'CA', region: 'West', lat: 34.0522, lng: -118.2437 },
  'sacramento-ca': { name: 'Sacramento, CA', state: 'CA', region: 'West', lat: 38.5816, lng: -121.4944 },
};

/** Alias strings (lowercased, cleaned) → canonical ID. */
const PLACE_ALIASES = {
  // England
  'england': 'england',
  'eng': 'england',
  'great britain': 'england',
  'london': 'london-uk',
  'london england': 'london-uk',
  'rickmansworth': 'rickmansworth-uk',

  // NH
  'hampton': 'hampton-nh',
  'hampton nh': 'hampton-nh',
  'hampton new hampshire': 'hampton-nh',
  'hampton mass': 'hampton-nh',
  'hampton ma': 'hampton-nh',
  'hampton falls': 'hampton-falls-nh',
  'hampton falls nh': 'hampton-falls-nh',
  'hampton falls new hampshire': 'hampton-falls-nh',
  'north hampton': 'north-hampton-nh',
  'north hampton nh': 'north-hampton-nh',
  'stratham': 'stratham-nh',
  'stratham nh': 'stratham-nh',
  'stratham new hampshire': 'stratham-nh',
  'exeter': 'exeter-nh',
  'exeter nh': 'exeter-nh',
  'rye': 'rye-nh',
  'rye nh': 'rye-nh',
  'rye new hampshire': 'rye-nh',
  'portsmouth': 'portsmouth-nh',
  'portsmouth nh': 'portsmouth-nh',
  'greenland': 'greenland-nh',
  'kensington': 'kensington-nh',
  'seabrook': 'seabrook-nh',
  'south newmarket': 'newfields-nh',
  'newfields': 'newfields-nh',
  'newmarket': 'newmarket-nh',
  'epping': 'epping-nh',
  'epping nh': 'epping-nh',
  'raymond': 'raymond-nh',
  'raymond nh': 'raymond-nh',
  'candia': 'candia-nh',
  'candia nh': 'candia-nh',
  'chester': 'chester-nh',
  'chester nh': 'chester-nh',
  'chester new hampshire': 'chester-nh',
  'deerfield': 'deerfield-nh',
  'deerfield nh': 'deerfield-nh',
  'nottingham': 'nottingham-nh',
  'poplin': 'fremont-nh',
  'fremont': 'fremont-nh',
  'kingston': 'kingston-nh',
  'east kingston': 'east-kingston-nh',
  'danville': 'danville-nh',
  'hawke': 'danville-nh',
  'sandown': 'sandown-nh',
  'brentwood': 'brentwood-nh',
  'londonderry': 'londonderry-nh',
  'derry': 'derry-nh',
  'salem nh': 'salem-nh',
  'newcastle': 'newcastle-nh',
  'new castle': 'newcastle-nh',
  'auburn': 'auburn-nh',
  'hampstead': 'hampstead-nh',
  'northwood': 'northwood-nh',
  'pittsfield': 'pittsfield-nh',
  'pittsfield nh': 'pittsfield-nh',
  'chichester': 'chichester-nh',
  'chichester nh': 'chichester-nh',
  'epsom': 'epsom-nh',
  'loudon': 'loudon-nh',
  'concord': 'concord-nh',
  'concord nh': 'concord-nh',
  'canterbury': 'canterbury-nh',
  'sanbornton': 'sanbornton-nh',
  'laconia': 'laconia-nh',
  'gilmanton': 'gilmanton-nh',
  'meredith': 'meredith-nh',
  'manchester': 'manchester-nh',
  'manchester nh': 'manchester-nh',
  'dover': 'dover-nh',
  'durham': 'durham-nh',
  'rochester': 'rochester-nh',
  'salmon falls': 'salmon-falls-nh',
  'rollinsford': 'salmon-falls-nh',
  'nashua': 'nashua-nh',
  'hollis': 'hollis-nh',
  'keene': 'keene-nh',
  'winchester': 'winchester-nh',
  'swanzey': 'swanzey-nh',
  'claremont': 'claremont-nh',
  'newport': 'newport-nh',
  'hanover': 'hanover-nh',
  'lebanon': 'lebanon-nh',
  'plainfield': 'plainfield-nh',
  'wakefield': 'wakefield-nh',
  'franklin nh': 'franklin-nh',
  'tilton': 'tilton-nh',
  'wolfeboro': 'wolfeboro-nh',
  'lancaster': 'lancaster-nh',
  'plymouth': 'plymouth-nh',
  'barnstead': 'barnstead-nh',
  'barrington': 'barrington-nh',
  'strafford': 'strafford-nh',
  'lee': 'lee-nh',
  'pembroke': 'pembroke-nh',
  'hooksett': 'hooksett-nh',
  'bow': 'bow-nh',
  'hopkinton': 'hopkinton-nh',
  'weare': 'weare-nh',
  'goffstown': 'goffstown-nh',
  'milford': 'milford-nh',
  'amherst': 'amherst-nh',
  'bedford nh': 'bedford-nh',
  'alton': 'alton-nh',
  'belmont': 'belmont-nh',
  'northfield': 'northfield-nh',
  'boscawen': 'boscawen-nh',
  'somersworth': 'somersworth-nh',
  'farmington': 'farmington-nh',
  'bristol': 'bristol-nh',
  'andover': 'andover-nh',
  'conway': 'conway-nh',
  'ossipee': 'ossipee-nh',
  'littleton': 'littleton-nh',

  // MA
  'boston': 'boston-ma',
  'boston ma': 'boston-ma',
  'boston mass': 'boston-ma',
  'boston massachusetts': 'boston-ma',
  'boston mass usa': 'boston-ma',
  'boston suffolk massachusetts united states': 'boston-ma',
  'charlestown': 'charlestown-ma',
  'north chelsea': 'revere-ma',
  'revere': 'revere-ma',
  'dorchester': 'dorchester-ma',
  'cambridge': 'cambridge-ma',
  'salem': 'salem-ma',
  'salem ma': 'salem-ma',
  'salem mass': 'salem-ma',
  'lynn': 'lynn-ma',
  'lynn ma': 'lynn-ma',
  'lynn mass': 'lynn-ma',
  'beverly': 'beverly-ma',
  'gloucester': 'gloucester-ma',
  'newbury': 'newbury-ma',
  'newburyport': 'newburyport-ma',
  'amesbury': 'amesbury-ma',
  'salisbury': 'salisbury-ma',
  'haverhill': 'haverhill-ma',
  'lawrence': 'lawrence-ma',
  'lowell': 'lowell-ma',
  'bedford': 'bedford-ma',
  'bedford ma': 'bedford-ma',
  'billerica': 'billerica-ma',
  'malden': 'malden-ma',
  'chelsea': 'chelsea-ma',
  'hadley': 'hadley-ma',
  'hadley ma': 'hadley-ma',
  'hadley mass': 'hadley-ma',
  'northampton': 'northampton-ma',
  'hingham': 'hingham-ma',
  'marshfield': 'marshfield-ma',
  'springfield': 'springfield-ma',
  'worcester': 'worcester-ma',
  'andover ma': 'andover-ma',
  'ipswich': 'ipswich-ma',
  'methuen': 'methuen-ma',
  'somerville': 'somerville-ma',
  'waltham': 'waltham-ma',
  'medford': 'medford-ma',

  // ME
  'buxton': 'buxton-me',
  'buxton me': 'buxton-me',
  'buxton maine': 'buxton-me',
  'saco': 'saco-me',
  'saco me': 'saco-me',
  'cornville': 'cornville-me',
  'cornville me': 'cornville-me',
  'skowhegan': 'skowhegan-me',
  'mt vernon': 'mt-vernon-me',
  'mount vernon': 'mt-vernon-me',
  'hiram': 'hiram-me',
  'frankfort': 'frankfort-me',
  'portland': 'portland-me',
  'portland me': 'portland-me',
  'biddeford': 'biddeford-me',
  'york': 'york-me',
  'gorham': 'gorham-me',
  'bangor': 'bangor-me',
  'augusta': 'augusta-me',
  'bath': 'bath-me',
  'kittery': 'kittery-me',
  'wells': 'wells-me',
  'berwick': 'berwick-me',
  'lewiston': 'lewiston-me',

  // CT / VT / RI
  'suffield': 'suffield-ct',
  'suffield ct': 'suffield-ct',
  'suffield conn': 'suffield-ct',
  'suffield connecticut': 'suffield-ct',
  'wethersfield': 'wethersfield-ct',
  'wethersfield ct': 'wethersfield-ct',
  'wethersfield connecticut': 'wethersfield-ct',
  'hartford': 'hartford-ct',
  'new haven': 'new-haven-ct',
  'killingworth': 'killingworth-ct',
  'bennington': 'bennington-vt',
  'bennington vt': 'bennington-vt',
  'wheelock': 'wheelock-vt',
  'newfane': 'newfane-vt',
  'barre': 'barre-vt',
  'burlington': 'burlington-vt',
  'brattleboro': 'brattleboro-vt',
  'montpelier': 'montpelier-vt',
  'providence': 'providence-ri',

  // Mid-Atlantic
  'franklin pa': 'franklin-pa',
  'franklin pennsylvania': 'franklin-pa',
  'philadelphia': 'philadelphia-pa',
  'philadelphia pa': 'philadelphia-pa',
  'pittsburgh': 'pittsburgh-pa',
  'new york': 'new-york-ny',
  'new york ny': 'new-york-ny',
  'new york city': 'new-york-ny',
  'nyc': 'new-york-ny',
  'brooklyn': 'brooklyn-ny',
  'albany': 'albany-ny',
  'buffalo': 'buffalo-ny',
  'rochester ny': 'rochester-ny',
  'vineland': 'vineland-nj',
  'vineland nj': 'vineland-nj',
  'washington': 'washington-dc',
  'washington dc': 'washington-dc',
  'martinsburg': 'martinsburg-wv',

  // Midwest & West
  'chicago': 'chicago-il',
  'chicago il': 'chicago-il',
  'minneapolis': 'minneapolis-mn',
  'minneapolis mn': 'minneapolis-mn',
  'cleveland': 'cleveland-oh',
  'cincinnati': 'cincinnati-oh',
  'detroit': 'detroit-mi',
  'milwaukee': 'milwaukee-wi',
  'st louis': 'st-louis-mo',
  'saint louis': 'st-louis-mo',
  'omaha': 'omaha-ne',
  'san francisco': 'san-francisco-ca',
  'mojave': 'mojave-ca',
  'victorville': 'mojave-ca',
  'lanes crossing': 'mojave-ca',
  'los angeles': 'los-angeles-ca',
  'sacramento': 'sacramento-ca',
};

function makePlaceObject(id) {
  const entry = CANONICAL_PLACES[id];
  if (!entry) return null;
  return {
    id,
    name: entry.name,
    state: entry.state,
    region: entry.region,
    lat: entry.lat,
    lng: entry.lng,
    historicNote: entry.historicNote || null,
  };
}

function cleanPlaceText(raw) {
  if (raw === null || raw === undefined) return '';
  let s = String(raw).replace(/\s+/g, ' ').trim();
  if (!s) return '';
  // Fix OCR hyphen breaks inside town names like "Deer- field"
  s = s.replace(/([A-Za-z])-\s+([A-Za-z])/g, '$1$2');
  // Strip trailing church/record suffixes like "Raymond. Ch"
  s = s.replace(/\.\s*ch\.?$/i, '');
  // Normalize common OCR spelling
  s = s.replace(/\bsuffeld\b/gi, 'Suffield');
  // Collapse punctuation for lookup
  s = s
    .replace(/[.,;:'"()[\]]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return s;
}

/**
 * Resolve a raw Lane genealogy birthplace string into a canonical town record.
 * Returns null for noise words, OCR person names, or unmapped places.
 */
export function resolveLanePlace(rawPlace) {
  if (rawPlace === null || rawPlace === undefined) return null;
  const orig = String(rawPlace).replace(/\s+/g, ' ').trim();
  if (!orig) return null;

  // Special case: immigrant origin notes beginning with "England"
  if (/^england\b/i.test(orig)) {
    return makePlaceObject('england');
  }

  const cleaned = cleanPlaceText(orig);
  if (!cleaned || cleaned.length < 3) return null;
  if (NOISE_EXACT.has(cleaned)) return null;

  if (Object.prototype.hasOwnProperty.call(PLACE_ALIASES, cleaned)) {
    return makePlaceObject(PLACE_ALIASES[cleaned]);
  }

  // Try stripping trailing "usa" / "united states"
  const noCountry = cleaned.replace(/\s+(usa|u s a|united states)$/i, '').trim();
  if (noCountry && Object.prototype.hasOwnProperty.call(PLACE_ALIASES, noCountry)) {
    return makePlaceObject(PLACE_ALIASES[noCountry]);
  }

  // Try stripping county segment for "Boston, Suffolk, Massachusetts" style
  const parts = orig.split(',').map((p) => cleanPlaceText(p)).filter(Boolean);
  if (parts.length >= 2) {
    const cityState = `${parts[0]} ${parts[parts.length - 1]}`.trim();
    if (Object.prototype.hasOwnProperty.call(PLACE_ALIASES, cityState)) {
      return makePlaceObject(PLACE_ALIASES[cityState]);
    }
    if (parts.length >= 3) {
      const cityRegion = `${parts[0]} ${parts[parts.length - 2]}`.trim();
      if (Object.prototype.hasOwnProperty.call(PLACE_ALIASES, cityRegion)) {
        return makePlaceObject(PLACE_ALIASES[cityRegion]);
      }
    }
  }

  return null;
}

/**
 * Parse a 4-digit year in [MIN_YEAR, 1910].
 */
export function parseYear(raw) {
  if (raw === null || raw === undefined || raw === '') return null;
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return null;
    const y = Math.floor(raw);
    return y >= MIN_YEAR && y <= 1910 ? y : null;
  }
  const m = String(raw).match(/\b(1[6-9]\d{2})\b/);
  if (!m) return null;
  const y = Number(m[1]);
  return y >= MIN_YEAR && y <= 1910 ? y : null;
}

/**
 * Great-circle distance in miles, rounded to 1 decimal place.
 */
export function haversineMiles(lat1, lng1, lat2, lng2) {
  const R = 3958.8;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

function isSuperNode(node) {
  if (!node) return true;
  if (Number(node.id) === 3189) return true;
  return /^others\s+connected\s+with/i.test(String(node.name || '').trim());
}

/**
 * Build places, deduplicated parent→child flows, aggregated corridors, and summary metadata.
 */
export function buildLaneMigrationDataset(familyData) {
  const nodes = Array.isArray(familyData?.nodes) ? familyData.nodes : [];
  const links = Array.isArray(familyData?.links) ? familyData.links : [];

  const nodeById = new Map();
  const placeByNodeId = new Map();
  const yearByNodeId = new Map();
  const placesMap = new Map();
  let resolvedBirthplaces = 0;

  for (const node of nodes) {
    if (!node || isSuperNode(node)) continue;
    nodeById.set(node.id, node);
    const year = parseYear(node.birthYear);
    yearByNodeId.set(node.id, year);

    const place = resolveLanePlace(node.born);
    if (!place) continue;
    resolvedBirthplaces += 1;
    placeByNodeId.set(node.id, place);

    if (!placesMap.has(place.id)) {
      placesMap.set(place.id, {
        ...place,
        firstYear: year,
        lastYear: year,
        birthCount: 0,
        inboundCount: 0,
        outboundCount: 0,
        people: [],
      });
    }
    const pRec = placesMap.get(place.id);
    pRec.birthCount += 1;
    if (year !== null) {
      if (pRec.firstYear === null || year < pRec.firstYear) pRec.firstYear = year;
      if (pRec.lastYear === null || year > pRec.lastYear) pRec.lastYear = year;
    }
    pRec.people.push({
      id: node.id,
      name: node.name || 'Unknown',
      birthYear: node.birthYear ?? '',
      deathYear: node.deathYear ?? '',
      generation: node.generation ?? null,
    });
  }

  // Deduplicated parent → child cross-town flows
  const seenMoves = new Set();
  const flows = [];
  const corridorsMap = new Map();
  let longestMove = null;

  for (const link of links) {
    if (!link || (link.relation !== 'father' && link.relation !== 'mother')) continue;
    const child = nodeById.get(link.source);
    const parent = nodeById.get(link.target);
    if (!child || !parent) continue;

    const childPlace = placeByNodeId.get(child.id);
    const parentPlace = placeByNodeId.get(parent.id);
    if (!childPlace || !parentPlace) continue;
    if (childPlace.id === parentPlace.id) continue;

    const dedupeKey = `${child.id}|${parentPlace.id}|${childPlace.id}`;
    if (seenMoves.has(dedupeKey)) continue;
    seenMoves.add(dedupeKey);

    const childYear = yearByNodeId.get(child.id);
    const parentYear = yearByNodeId.get(parent.id);
    const year =
      childYear !== null && childYear !== undefined
        ? childYear
        : parentYear !== null && parentYear !== undefined
          ? Math.min(MAX_YEAR, parentYear + 28)
          : null;

    const distanceMiles = haversineMiles(
      parentPlace.lat,
      parentPlace.lng,
      childPlace.lat,
      childPlace.lng,
    );

    const flow = {
      id: `${parentPlace.id}->${childPlace.id}:${child.id}`,
      fromId: parentPlace.id,
      toId: childPlace.id,
      fromName: parentPlace.name,
      toName: childPlace.name,
      fromLat: parentPlace.lat,
      fromLng: parentPlace.lng,
      toLat: childPlace.lat,
      toLng: childPlace.lng,
      year,
      childId: child.id,
      childName: child.name || 'Unknown',
      parentId: parent.id,
      parentName: parent.name || 'Unknown',
      distanceMiles,
      generation: child.generation ?? null,
      regionFrom: parentPlace.region,
      regionTo: childPlace.region,
    };
    flows.push(flow);

    if (!longestMove || distanceMiles > longestMove.distanceMiles) {
      longestMove = {
        fromName: parentPlace.name,
        toName: childPlace.name,
        childName: flow.childName,
        year,
        distanceMiles,
      };
    }

    const fromRec = placesMap.get(parentPlace.id);
    const toRec = placesMap.get(childPlace.id);
    if (fromRec) fromRec.outboundCount += 1;
    if (toRec) toRec.inboundCount += 1;

    const cKey = `${parentPlace.id}->${childPlace.id}`;
    if (!corridorsMap.has(cKey)) {
      corridorsMap.set(cKey, {
        id: cKey,
        fromId: parentPlace.id,
        toId: childPlace.id,
        fromName: parentPlace.name,
        toName: childPlace.name,
        fromLat: parentPlace.lat,
        fromLng: parentPlace.lng,
        toLat: childPlace.lat,
        toLng: childPlace.lng,
        count: 0,
        firstYear: year,
        lastYear: year,
        distanceMiles,
        moves: [],
      });
    }
    const corr = corridorsMap.get(cKey);
    corr.count += 1;
    if (year !== null) {
      if (corr.firstYear === null || year < corr.firstYear) corr.firstYear = year;
      if (corr.lastYear === null || year > corr.lastYear) corr.lastYear = year;
    }
    corr.moves.push({
      childId: child.id,
      childName: flow.childName,
      parentName: flow.parentName,
      year,
    });
  }

  const places = Array.from(placesMap.values())
    .map((p) => {
      p.people.sort((a, b) => {
        const ay = parseYear(a.birthYear) ?? 9999;
        const by = parseYear(b.birthYear) ?? 9999;
        if (ay !== by) return ay - by;
        return String(a.name).localeCompare(String(b.name));
      });
      return p;
    })
    .sort((a, b) => b.birthCount - a.birthCount || a.name.localeCompare(b.name));

  const corridors = Array.from(corridorsMap.values())
    .map((c) => {
      c.moves.sort((a, b) => (a.year ?? 9999) - (b.year ?? 9999));
      return c;
    })
    .sort((a, b) => b.count - a.count || b.distanceMiles - a.distanceMiles);

  const states = new Set(places.map((p) => p.state).filter(Boolean));
  const years = flows.map((f) => f.year).filter((y) => y !== null);
  const minYear = years.length ? Math.min(...years) : MIN_YEAR;
  const maxYear = years.length ? Math.max(...years) : MAX_YEAR;

  return {
    meta: {
      totalPeople: nodes.length,
      resolvedBirthplaces,
      totalPlaces: places.length,
      totalMoves: flows.length,
      totalCorridors: corridors.length,
      minYear,
      maxYear,
      statesReached: states.size,
      longestMove,
    },
    places,
    flows,
    corridors,
  };
}

let cachedMigrationKey = '';
let cachedMigrationData = null;

export function getLaneMigrationDataset() {
  const familyData = getAllFamilyData();
  if (!familyData) return null;
  const key = `${familyData.nodes?.length || 0}|${familyData.links?.length || 0}`;
  if (cachedMigrationData && cachedMigrationKey === key) {
    return cachedMigrationData;
  }
  cachedMigrationData = buildLaneMigrationDataset(familyData);
  cachedMigrationKey = key;
  return cachedMigrationData;
}

export default {
  resolveLanePlace,
  parseYear,
  haversineMiles,
  buildLaneMigrationDataset,
  getLaneMigrationDataset,
};
