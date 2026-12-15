import { smooth, STILL } from '../routes.js';

// Both rides follow one clock. The last dissolve meets the last sentence of the story.
export const railEdit = [
  [10.6, 'seat', 1.55],
  [22.2, 'lineside', 1.55],
  [36.8, 'ridge', 1.74],
  [52.1, 'lead', 1.68],
  [63.6, 'arches', 1.79],
  [76.3, 'seat', 1.68],
  [88.1, 'footplate', 1.68],
  [100.1, 'clearing', 1.84],
  [114.2, 'front', 1.72],
  [127.1, 'platform', 1.9],
  [143.5, 'bank', 2.11],
  [154.25, 'room', 2.43]
];
export const boatEdit = [
  [10.6, 'seat', 1.52],
  [23.5, 'breakwater', 1.61],
  [36.2, 'wide', 1.87],
  [51.1, 'bows', 1.83],
  [63.1, 'family', 1.53],
  [77.4, 'lookout', 1.82],
  [90.2, 'trail', 1.76],
  [105.8, 'front', 1.86],
  [119.5, 'seat', 1.87],
  [135, 'pier', 1.95],
  [146.6, 'bank', 2.01],
  [154.34, 'room', 2.41]
];

// The first carriage is our origin. The engine is eight metres ahead and the second coach behind.
export function railCamera(shot, t, local, road, place) {
  const u = (a, b) => smooth(a, b, t);
  switch (shot) {
    case 'opening': {
      const k = u(-2, 14);
      return place(
        road(-15.9 + 6.6 * k, 6.45 - 3.74 * k, -23.7 + 6.6 * k),
        local(0.51, 2.1, -4.73 - 1.1 * k),
        36.8 - 3.73 * k
      );
    }
    case 'seat': {
      const k = u(11, 84);
      return place(local(0.21, 2.266, -1.47 + 0.13 * k), local(1.43, 2.269, -1.874 - 0.23 * k), 55.4);
    }
    case 'lineside': {
      const k = u(18, 42);
      return place(
        road(-16.67 - 2.27 * k, 4.08 + 2.88 * k, -26.2 + 30.2 * k),
        local(0, 1.7, -6.02 + 3.19 * k),
        32.7 + 5.73 * k
      );
    }
    case 'ridge': {
      const k = u(34, 56);
      return place(
        road(8.4 + 28.1 * k, 11.67 + 6.09 * k, 24 + 18.47 * k),
        local(-1.22, 2.83, -5.7 - 8.6 * k),
        38.15 + 1.93 * k
      );
    }
    case 'lead': {
      const k = u(50, 67);
      return place(
        road(-3.2 - 6.92 * k, 1.86 + 0.92 * k, -21.5 - 1.48 * k),
        local(0.21, 1.58, -8.7 + 1.72 * k),
        30.9 + 3.45 * k
      );
    }
    case 'arches': {
      const k = u(61, 80);
      return place(
        road(-41.8 - 9.83 * k, -12.1 + 14.1 * k, -27.9 + 42.3 * k),
        local(0.07, -2.69 + 0.67 * k, -2.03),
        35.82 + 3.4 * k
      );
    }
    case 'footplate': {
      const k = u(86, 103);
      return place(road(1.31, 2.99, -7.91), road(1.34 + 0.549 * k, 2.51, -15.71), 54.9);
    }
    case 'clearing': {
      const k = u(98, 117);
      return place(
        road(14.37, 5.68 - 0.9 * k, 11.67 - 20.8 * k),
        local(-0.08, 1.73, -2.68 - 2.96 * k),
        39.62
      );
    }
    case 'front':
      return place(road(-1.91, 2.193, -22.3), local(0.071, 1.829, -7.03), 30.89);
    case 'platform': {
      const k = u(123, 147);
      return place(
        road(-9.24 + 4.79 * k, 8.4 - 5.22 * k, 20.18 - 10.43 * k),
        local(1.52, 1.72, -6.51),
        38.73
      );
    }
    case 'bank': {
      const k = u(140, 158);
      return place(
        local(-14.18 + 3.6 * k, 2.14 + 0.92 * k, -24.99 + 4.61 * k),
        local(1.41, 2.26, -5.9),
        36.27
      );
    }
    case 'room': {
      const k = u(154, STILL);
      return place(
        local(0.04 + 0.145 * k, 2.51 - 0.18 * k, 1.39 + 0.526 * k),
        local(0.042 - 0.23 * k, 2.213 - 0.085 * k, 3.54 - 0.358 * k),
        48.72 - 7.42 * k
      );
    }
    case 'follow':
      return place(road(-4.3, 4.76, 21.3), local(0, 1.86, 5), 35.7);
    case 'wide':
      return place(road(-2.13, 13.8, 29.3), road(1.85, 1.48, -9.6), 39.7);
  }
}

export function boatCamera(shot, t, local, road, place) {
  const u = (a, b) => smooth(a, b, t);
  switch (shot) {
    case 'opening': {
      const k = u(-2, 14);
      return place(
        road(-12.6 + 7.13 * k, 5.91 - 3.77 * k, -16.46 + 4.9 * k),
        local(1.87 - 1.13 * k, 1.65, -0.39),
        36.1
      );
    }
    case 'seat': {
      const k = u(15, 129);
      return place(
        local(0.074 + 0.084 * k, 1.763, -0.232),
        local(0.086 + 0.261 * k, 1.609 + 0.095 * k, -2.097),
        58.61
      );
    }
    case 'breakwater': {
      const k = u(21, 40);
      return place(
        road(-9.92, 1.74 + 0.61 * k, -11.71 + 22.18 * k),
        local(0.32, 1.619 + 0.837 * k, -1.32 + 0.92 * k),
        36.52 + 6.53 * k
      );
    }
    case 'wide': {
      const k = u(35, 55);
      return place(
        road(-5.71 - 8.5 * k, 7.88 + 8.9 * k, 19.7 + 12.9 * k),
        local(1.01, 2.43, -4.71 - 6.7 * k),
        37.7
      );
    }
    case 'bows': {
      const k = u(49, 67);
      return place(
        road(5.14 + 6.46 * k, 1.29 + 1.191 * k, -10.51 + 2.7 * k),
        local(-0.21, 1.19, -1.61 + 0.462 * k),
        37.87
      );
    }
    case 'family': {
      const k = u(61, 81);
      return place(
        road(0.742 + 3.33 * k, 3.87 + 1.11 * k, 8.73 + 1.63 * k),
        local(3.164, 1.146, -1.95),
        41.26
      );
    }
    case 'lookout': {
      const k = u(74, 94);
      return place(road(14.98, 3.52 - 1.22 * k, -10.81 + 17.53 * k), local(2.973, 1.01, -0.753), 38.3);
    }
    case 'trail': {
      const k = u(87, 107);
      return place(
        road(-1.06 - 4.77 * k, 9.3 - 5.68 * k, 12.41 + 4.11 * k),
        local(0.06, 1.02, 1.97 - 0.48 * k),
        40.52
      );
    }
    case 'front':
      return place(road(4.26, 1.29, -11.22), local(0.14, 1.39, -0.3), 35.3);
    case 'follow':
      return place(road(-3.56, 3.18, 10.63), local(0.21, 1.28, -0.71), 36.1);
    case 'pier': {
      const k = u(132, 149);
      return place(
        road(-10.62 + 6.97 * k, 7.4 - 3.94 * k, 21.98 - 8.42 * k),
        local(4.72 - 2.51 * k, 2.81 - 0.746 * k, -2.54),
        40.52
      );
    }
    case 'bank': {
      const k = u(145, 158);
      return place(
        local(-10.93 + 2.4 * k, 1.42 + 0.39 * k, -10.78 + 1.22 * k),
        local(1.57, 2.1, -0.38),
        36.83
      );
    }
    case 'room': {
      const k = u(153.7, STILL);
      return place(
        local(-0.045 + 0.179 * k, 1.68 - 0.267 * k, -0.541 + 0.438 * k),
        local(-0.024 + 0.169 * k, 1.314 - 0.076 * k, 1.527 - 0.382 * k),
        49.8 - 8.62 * k
      );
    }
  }
}
