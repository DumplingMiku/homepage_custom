# Homepage Customizations

Custom JS and CSS enhancements for the [gethomepage](https://gethomepage.dev/) dashboard.

## Features

### 1. Browser HTTPing (Latency Monitor)
Automatically adds a latency badge (ms) to any service card with an `href`.
- **Live Updates**: Refreshes every 15 seconds.
- **Visual Cues**: Color-coded based on latency (Green < 80ms, Amber < 250ms, Orange ≥ 250ms, Red for Offline).
- **Rolling Average**: Displays an average of the last 3 samples to smooth out spikes.

### 2. Minecraft Status Enhancements
Improved UI for Minecraft server widgets:
- **Status Dot**: Adds a glowing status dot (Green/Red) directly to the card header.
- **Expandable Widget**: Collapses the detailed widget by default. Click the card to toggle the details (Online players, version, etc.).
- **Auto-Cleanup**: Automatically handles layout for Minecraft service groups.

## Installation

1.  **CSS**: Copy the content of `custom.css` into your homepage `config/custom.css`.
2.  **JS**: Copy the content of `custom.js` into your homepage `config/custom.js`.
3.  **Services**: Configure your `services.yaml` as usual. For the ping badge to appear, the service must have an `href` defined.

## Configuration Example

```yaml
- Google:
    icon: google
    href: https://google.com
    description: "[ping]" # The JS will append the badge here

- Minecraft:
    icon: minecraft
    widget:
      type: minecraft
      url: tcp://localhost:25565
```

## Files
- `custom.js`: Logic for pinging and Minecraft UI interactions.
- `custom.css`: Styling for badges and animations.
- `service.yaml`: Example configuration.
