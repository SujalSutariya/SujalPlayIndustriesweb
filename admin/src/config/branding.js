const image = (name) =>
    "/images/" + encodeURIComponent(name);


export const branding = {

    // Original company logo

    logo: image("spi-logo.png"),


    // White sidebar logo

    sidebar: image("spi-logo-white.png"),


    // Collapsed sidebar icon

    icon: image("spi-icon.png"),


    // Login background image

    login: image("SPSL - 12, ROLLER SLIDE2.jpg"),


    // Dashboard welcome banner

    hero: image("SMPS - 13, 3 Square dack Multiplay Unit.png"),


    // Backup image

    fallback: image("swing.png"),


    // Company tagline

    tagline: "Khushiyon Ka Khajana"

};