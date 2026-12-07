declare module swiffyslider {
  /** @description the slider version */
  export const version: string;
  /**
   * @description Manually starts autoplay for a container using the specified timeout. Autopause can be enabled. Usually auto play is handled using css option classes. This method can be used to start autoplay when the slider scrolls into view or similar. The passed slider element has to be a .swiffy-slider element.
   */
  export function autoPlay(sliderElement: any, timeout: number): void;
  /**
   * @description Initializes all instances of .swiffy-slider elements and binds events to handle navigation, indicators and autoplay. By default document.body is searched for instances, but can be limited further to i.e. content area (and skip header, navigation, footer etc) to further improve init performance.
   *
   * @param rootElement
   */
  export function init(rootElement: Element): void;
  /**
   * @description Initializes one instance of swiffy slider wrapper. The passed element has to be a .swiffy-slider element
   */
  export function initSlider(sliderElement: Element): void;
  /**
   * @description Slides to the next slide or next page depending on the nav settings. The passed slider element has to be a `.swiffy-slider` element. By default this method slides next, but call it with false to slide to previous
   *
   * @param sliderElement
   * @param next
   */
  export function slide(sliderElement: Element, next?: boolean): void;
  /**
   * @description
   * This method is called when an indicator button is clicked. Should not be called directly. Instead
   * call slideTo
   */
  export function slideToByIndicator(): void;
  /**
   * @description Slides to the specified slide (index starts with `0` for `first slide`). The passed slider element has to be a `.swiffy-slider` element.
   */
  export function slideTo(sliderElement: Element, slideIndex: number): void;

  /**
   * @description Provide a `callback/delegate` function to get called when sliding ends. The default timeout is `125ms` and should not be too low as it could cause the delegate to be called more than once on each scroll. The passed slider element has to be a `.swiffy-slider` element.
   */
  export function onSlideEnd(
    sliderElement: Element,
    delegate: () => void,
    timeout?: number
  ): void;

  /**
   * @description Manually updates the indicators active state to reflect the current position of the slider. The passed slider element has to be a `.swiffy-slider` element.
   */
  export function handleIndicators(sliderElement: Element): void;
}
