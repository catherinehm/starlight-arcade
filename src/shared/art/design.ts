/** Pieces of the approved screen artwork, by file name. */
export const designUrl = (name: string) => `${import.meta.env.BASE_URL}assets/design/${name}.webp`;
/** The approved screens were painted at this size; every position in the code is in these units. */
export const DESIGN_WIDTH = 1152;
export const DESIGN_HEIGHT = 864;
