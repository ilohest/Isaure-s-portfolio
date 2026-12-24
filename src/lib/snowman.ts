/**
 * Le bonhomme de neige posé sur le bouton de l'accueil quand le « Mode hiver » est activé dans Sanity.
 * Même main que le bateau (voir boat.ts) : mêmes classes de traits, même papier, même filtre #boat-rough.
 */
export const SNOWMAN_VIEWBOX = '0 0 48 60';

export const snowmanInner =
  '<g filter="url(#boat-rough)">' +
  // neige (papier)
  '<path class="boat-paper" d="M24,31 C33,30.6 39,37 38.8,45 C38.6,52 34,57.4 24,57.4 C14,57.4 9.4,52 9.2,45 C9,37 15,30.6 24,31 Z"/>' +
  '<path class="boat-paper" d="M24,13.4 C30.4,13.2 34,17.6 33.8,22.8 C33.6,28.4 29.6,32 24,32 C18.4,32 14.4,28.4 14.2,22.8 C14,17.6 17.6,13.2 24,13.4 Z"/>' +
  // corps : deux traits ouverts
  '<path class="boat-line" d="M17,32.6 C10.4,36 8,42.4 9.6,48.4 C11,54 16,57.2 23,57.5"/>' +
  '<path class="boat-line" d="M31.4,32.8 C37.6,36.4 40.2,42.6 38.4,48.8 C36.8,54.2 31.6,57.4 25,57.4"/>' +
  '<path class="boat-line boat-line--thick" d="M35.6,40 C37,46 34.6,51.6 29.4,54.6"/>' +
  // tête
  '<path class="boat-line" d="M16.4,16.4 C13.4,20 13.4,25.4 16.4,28.8"/>' +
  '<path class="boat-line" d="M31.4,16 C34.8,19.8 34.6,25.6 31.4,29"/>' +
  // chapeau
  '<path class="boat-paper boat-paper--b" d="M16.8,14 L17.6,3.6 L30.2,3 L31.4,13.6 Z"/>' +
  '<path class="boat-line" d="M11.8,14.6 C18,15.6 30,15.2 36.4,13.8"/>' +
  '<path class="boat-line boat-line--thin" d="M17,14.2 C17.6,10.6 17.2,7 17.6,3.6 C21.6,2.6 26.4,2.8 30.2,3 C30.4,6.6 31,10 31.2,13.6"/>' +
  '<path class="boat-line boat-line--thick" d="M17.8,11.4 C22,12.2 26.6,12 30.6,11"/>' +
  // yeux, nez, sourire
  '<path class="boat-line" d="M20.2,20.2 L20.3,20.7 M27.4,20 L27.5,20.5"/>' +
  '<path class="boat-line boat-line--thin" d="M24,22.4 C27.6,22.4 30.6,23.2 33,24.4 C30,25 26.8,25 24,24.6"/>' +
  '<path class="boat-line boat-line--thin" d="M19.6,26 C21.2,27.8 24,28.4 26.4,27.6"/>' +
  // écharpe
  '<path class="boat-line boat-line--thick" d="M16.2,31 C21,33.4 27.4,33.4 32,30.8"/>' +
  '<path class="boat-line" d="M16,30 C21,32.4 27.4,32.4 32.2,29.8 M19.4,32.6 C18.8,36 17.8,38.6 16.8,41 M22,33 C21.8,36.2 21,39 20.2,41.6"/>' +
  // boutons
  '<path class="boat-line" d="M26,39.4 L26.1,39.9 M26.2,46 L26.3,46.5"/>' +
  // bras en branches
  '<path class="boat-line boat-line--thin" d="M10.4,40.4 C7.4,38 5,35 2.4,32.4 M5.4,35.4 L2,36 M5.4,35.4 L5.6,31.8"/>' +
  '<path class="boat-line boat-line--thin" d="M37.8,40 C40.4,37 42.8,33.8 45.6,30.6 M42.6,34 L42,30.6 M42.6,34 L46,34.4"/>' +
  '</g>';
