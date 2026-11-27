# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Get started

1. Install dependencies

   ```bash
   bun install
   ```

2. Start the app

   ```bash
   bunx expo start
   ```

> **Note:** This project uses **Bun** (`bun.lock`) by default. If you run into any Bun-specific issues or prefer Node, you can use `npm install` / `npx expo start` as a fallback—just make sure **not** to commit `package-lock.json`.

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **src/app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

### Other setup steps

- To run ESLint for linting, run `bunx expo lint`, or follow the guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- To run TypeScript typechecking, run `bunx tsc --noEmit`
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Firestore rules for unique usernames

Registration reserves a case-insensitive username in the `usernames` collection. Merge this block into the existing Firestore rules for your Firebase project; do not replace the rules for spots or reviews:

```text
match /usernames/{username} {
  allow get: if request.auth != null;
  allow list: if false;
  allow create: if request.auth != null
    && request.resource.data.keys().hasOnly(["uid"])
    && request.resource.data.uid == request.auth.uid;
  allow update, delete: if false;
}
```

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
