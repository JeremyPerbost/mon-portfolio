import sectionPaging from "./sectionPaging";

let stop, panel, scrollTo, now;
beforeEach(() => {
  now = 1000;
  jest.spyOn(performance, "now").mockImplementation(() => now);
  window.matchMedia = jest.fn(() => ({matches:false}));
  panel = document.createElement("section");
  panel.className = "section";
  document.body.appendChild(panel);
  const scroller = {scrollTop:700, clientHeight:700};
  scrollTo = jest.fn(({top}) => {scroller.scrollTop = top;});
  scroller.scrollTo = scrollTo;
  stop = sectionPaging(scroller, [0,700,1400,2100].map(offsetTop => ({offsetTop})));
});
afterEach(() => {stop(); panel.remove(); jest.restoreAllMocks();});
function wheel(deltaY, options={}) {
  const event = new WheelEvent("wheel", {bubbles:true,cancelable:true,deltaY,...options});
  panel.dispatchEvent(event);
  return event.defaultPrevented;
}

test("a small gesture advances once even with a long inertial tail", () => {
  expect(wheel(2)).toBe(true);
  expect(wheel(4)).toBe(true);
  for (let i=0;i<20;i++) { now+=55; wheel(10); }
  expect(scrollTo).toHaveBeenCalledTimes(1);
  expect(scrollTo).toHaveBeenCalledWith({top:1400,behavior:"smooth"});
  now+=200;
  wheel(-8);
  expect(scrollTo).toHaveBeenLastCalledWith({top:700,behavior:"smooth"});
});
test("preserves horizontal navigation, zoom, and reading expanded content", () => {
  expect(wheel(8,{deltaX:30})).toBe(false);
  expect(wheel(35,{ctrlKey:true})).toBe(false);
  Object.defineProperties(panel,{scrollHeight:{value:950},clientHeight:{value:700}});
  expect(wheel(60)).toBe(false);
  expect(scrollTo).not.toHaveBeenCalled();
  panel.scrollTop=250;
  now+=220;
  expect(wheel(60)).toBe(true);
  expect(scrollTo).toHaveBeenCalledTimes(1);
});
test("page keys stop at the edge and respect reduced motion", () => {
  stop();
  window.matchMedia.mockReturnValue({matches:true});
  stop = sectionPaging({scrollTop:0,clientHeight:700,scrollTo},[{offsetTop:0},{offsetTop:700}]);
  panel.dispatchEvent(new KeyboardEvent("keydown",{key:"PageUp",bubbles:true}));
  expect(scrollTo).not.toHaveBeenCalled();
  panel.dispatchEvent(new KeyboardEvent("keydown",{key:"PageDown",bubbles:true}));
  expect(scrollTo).toHaveBeenCalledWith({top:700,behavior:"instant"});
});
