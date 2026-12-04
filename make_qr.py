"""Generate one print-ready QR code for the WfWI 25th anniversary page."""
import os

import qrcode
from qrcode.image.svg import SvgPathFillImage

URL = "https://wfwi.com.ng"
OUT = "qr"


def main():
    os.makedirs(OUT, exist_ok=True)

    qr = qrcode.QRCode(
        version=None,                                       # smallest size that fits
        error_correction=qrcode.constants.ERROR_CORRECT_Q,  # still scans if ~25% is damaged
        box_size=20,
        border=4,                                           # white margin scanners need
    )
    qr.add_data(URL)
    qr.make(fit=True)

    # PNG for screens, WhatsApp and quick checks
    qr.make_image(fill_color="#00343a", back_color="white").save(f"{OUT}/wfwi-25-qr.png")
    # SVG for the printer: white background, stays sharp at any size
    qr.make_image(image_factory=SvgPathFillImage).save(f"{OUT}/wfwi-25-qr.svg")

    print(f"Saved {OUT}/wfwi-25-qr.png and {OUT}/wfwi-25-qr.svg -> {URL}")


if __name__ == "__main__":
    main()