export class ColorUtil {
  static getMatchColor(color: string): string {
    if (color) {
      const hexColor = color.slice(1);
      const red = parseInt(hexColor.substring(0, 2), 16);
      const green = parseInt(hexColor.substring(2, 4), 16);
      const blue = parseInt(hexColor.substring(4, 6), 16);
      const luminance = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
      return luminance > 0.7 ? '#000000' : '#FFFFFF';
    }
    return '#FFFFFF';
  }

  static getDarkenedColor(hex: string, percent: number): string {
    // Parse the hex color value
    let num = parseInt(hex.slice(1), 16);

    // Calculate the darken amount
    let amt = Math.round(2.55 * percent);

    // Shift the red, green, and blue components to make the color darker
    let r = (num >> 16) - amt;
    let g = ((num >> 8) & 0x00ff) - amt;
    let b = (num & 0x0000ff) - amt;

    // Ensure the values are within the valid range (0-255)
    r = Math.min(255, Math.max(0, r));
    g = Math.min(255, Math.max(0, g));
    b = Math.min(255, Math.max(0, b));

    // Convert the components back to hex and concatenate them
    return `#${((r << 16) | (g << 8) | b).toString(16)}`;
  }

  static uuidToHexColor(uuid: string) {
    // Simple hash function to convert UUID to a consistent integer
    let hash = 0;
    for (let i = 0; i < uuid.length; i++) {
      hash = uuid.charCodeAt(i) + ((hash << 5) - hash);
    }

    // Convert hash to a 6-digit hexadecimal color code
    let color = '#';
    for (let i = 0; i < 3; i++) {
      const value = (hash >> (i * 8)) & 0xff; // Extract 3 bytes
      color += ('00' + value.toString(16)).slice(-2); // Ensure 2-digit format
    }

    return color;
  }

  static lightenHexColor(hex: string, percent: number) {
    if (!hex) return;
    // if(!hex) hex = '#55B2FE';
    // Convert hex to RGB
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    // Calculate the new RGB values by adding a percentage of the difference between the color and 255 (white)
    const newR = Math.min(255, Math.floor(r + ((255 - r) * percent) / 100));
    const newG = Math.min(255, Math.floor(g + ((255 - g) * percent) / 100));
    const newB = Math.min(255, Math.floor(b + ((255 - b) * percent) / 100));

    // Convert RGB back to hex
    const toHex = (value: any) => value.toString(16).padStart(2, '0');
    return `#${toHex(newR)}${toHex(newG)}${toHex(newB)}`;
  }
}
