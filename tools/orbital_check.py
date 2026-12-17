"""Offline geographic smoke tests for the shipped JPEGs. Requires numpy and Pillow."""

from pathlib import Path
import unittest

import numpy as np
from PIL import Image


ROOT = Path(__file__).resolve().parents[1] / "public" / "globe"


def pixel(lon, lat):
    return int((lon + 180) * 8192 / 360), int((90 - lat) * 4096 / 180)


class OrbitalMaps(unittest.TestCase):
    def test_geographic_controls(self):
        with (Image.open(ROOT / "earth.jpg") as day, Image.open(ROOT / "relief.jpg") as height,
              Image.open(ROOT / "night.jpg") as lights):
            # The central highland lies between two water bodies in the same
            # map row range. Black Marble puts the city on the highland.
            city = pixel(35.22, 31.78)
            self.assertGreater(day.getpixel(city)[0], day.getpixel(city)[2])
            self.assertTrue(20 <= height.getpixel(city) <= 40)
            self.assertGreater(lights.getpixel(city), 200)
            for water in [pixel(35.52, 31.55), pixel(32, 33)]:
                r, g, b = day.getpixel(water)
                self.assertTrue(b > g + 20 and g > r)
                self.assertLess(height.getpixel(water), 4)
                self.assertLess(lights.getpixel(water), 8)
            self.assertGreater(height.getpixel(pixel(86.92, 27.99)), 240)
            for lon, lat in [(-118.23, 34.05), (151.2, -33.9), (2.35, 48.85)]:
                self.assertGreater(lights.getpixel(pixel(lon, lat)), 180)
            self.assertGreater(min(day.getpixel(pixel(0, 89.9))), 160)
            self.assertGreater(min(day.getpixel(pixel(0, -89.9))), 200)

    def test_continuity(self):
        for name, limit in [("earth", 4), ("relief", 1), ("night", 1), ("clouds", 8)]:
            with self.subTest(name=name), Image.open(ROOT / (name + ".jpg")) as im:
                self.assertEqual(im.size, (8192, 4096))
                grid = np.asarray(im)
                seam = np.abs(grid[:, 0].astype(np.int16) - grid[:, -1]).mean()
                self.assertLess(seam, limit)
                print(f"{name} mean absolute date-line step {seam:.2f} / 255")
                if name == "clouds":
                    for row in [grid[0], grid[-1]]:
                        self.assertLess(row.std(), 3)
                        self.assertGreater(row.mean(), 40)

    def test_cloud_contrast(self):
        with Image.open(ROOT / "clouds.jpg") as im:
            grid = np.asarray(im)
            # Hurricane Ian and clear sky over the eastern Mediterranean
            # in the source mosaic before the renderer animates it.
            gulf = grid[1420:1560, 2140:2240]
            self.assertGreater(gulf.mean(), 190)
            self.assertGreater(gulf.std(), 15)
            self.assertLess(grid[1280:1350, 4810:4900].mean(), 35)


if __name__ == "__main__":
    unittest.main()
