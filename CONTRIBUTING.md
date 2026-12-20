# Contributing

Hey! Thank you so much for taking a look at this project. Here are ressources and guidelines to guide you on how to make a contribution.

## Setting up

This project is a Webextension, and it uses npm + web-ext for the development tools.

1. Clone the repo and cd into it

```
git clone https://github.com/skueee/lookme/
cd lookme
```

2. Install the dev dependencies (make sure you have [npm](https://npmjs.org) installed)

```
npm install
```

Everything is setted up! Now, you can go over to the developping section.

## Developping and testing

### Running

If you want to run the extension to try your changes, just run this:

```
npm run dev
```

If you want to enable the devtools, run this:

```
npm run dev -- --devtools
```

If you want to build the project, you can:

- Build with the npm script

```
npm run build
```

- Build from the shell script, if you are on Linux (running it is not recommended for devs, but it is the one ran by the building pipeline. Gets rid of unused things):

```
./build.sh
```

If you want to try the Android version, take an Android device with Firefox installed and USB debugging enabled, connect it via adb, copy its device id, and run this:

```
npm run dev:mobile -- <device id>
```

### Testing

Before any PR, please run these:

```
npm run format
npm run lint
npm run test
```

And fix any issue reported by lint and test. It is recommended to also write tests for your change.

If you did changes to a translation, please run this (replace locale by the locale, like en or fr):

```
npm run spell:{locale}
```

Do not run it if you added a new locale, since the tests need to be added manually.

The spellcheck may flag technical words; just add them to `cspell.json`

## Submitting a PR

After running the tests succesfully, you can submit your PR.

Please write it in English (linguistic errors are okay), by yourself. Include what what you did, screenshots...

Make sure to allow edits by mainteners.

## AI usage

AI is fine as long as you review every single line wrote, and that you wanted to do the change (do not run an AI just do discover bugs and things to add).

Most of the code should be human made.

Your PR can't be co-authored by an AI agent.
