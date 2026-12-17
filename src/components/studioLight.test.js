import { followLight, startLight } from "./studioLight";

const matchMedia = window.matchMedia;
let reduced, stop, unsubscribe, record;

beforeEach(() => {
  jest.useFakeTimers();
  reduced = new EventTarget();
  reduced.matches = false;
  window.matchMedia = () => reduced;
  record = jest.fn();
  stop = startLight();
  unsubscribe = followLight(record);
});

afterEach(() => {
  unsubscribe();
  stop();
  window.matchMedia = matchMedia;
  jest.useRealTimers();
});

function pointer() {
  window.dispatchEvent(new MouseEvent("pointermove", {
    clientX:window.innerWidth, clientY:window.innerHeight,
  }));
}

test("eases toward the pointer and stops requesting frames at rest", () => {
  pointer();
  jest.advanceTimersByTime(20);
  expect(record.mock.calls.length).toBeGreaterThan(1);
  const x = record.mock.calls[1][0];
  expect(x).toBeGreaterThan(record.mock.calls[0][0]);
  expect(x).toBeLessThan(1);
  jest.advanceTimersByTime(1500);
  expect(record).toHaveBeenLastCalledWith(1,-1);
  expect(jest.getTimerCount()).toBe(0);
});

test("reduced motion resets the light and ignores further pointer movement", () => {
  const initial = record.mock.calls[0];
  pointer();
  jest.advanceTimersByTime(100);
  reduced.matches = true;
  reduced.dispatchEvent(new Event("change"));
  jest.advanceTimersByTime(20);
  expect(record).toHaveBeenLastCalledWith(...initial);
  record.mockClear();
  pointer();
  jest.advanceTimersByTime(100);
  expect(record).not.toHaveBeenCalled();
});
