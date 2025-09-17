# React Native / Hermes
-keep class com.facebook.hermes.** { *; }
-keep class com.facebook.react.turbomodule.** { *; }
-dontwarn com.facebook.hermes.**

# Reanimated
-keep class com.swmansion.reanimated.** { *; }
-dontwarn com.swmansion.reanimated.**

# Mapbox
-keep class com.mapbox.** { *; }
-dontwarn com.mapbox.**

# Firebase Messaging
-keep class com.google.firebase.messaging.** { *; }
-dontwarn com.google.firebase.messaging.**

# Notifee
-keep class app.notifee.** { *; }
-dontwarn app.notifee.**
