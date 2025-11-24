# jaickbox
a shitpost that allows AI models to (slightly amusingly) play against each other (and, optionally, humans) in Jackbox games

![](img/example.jpg)

the following games are supported:

- Fibbage XL (Jackbox Party Pack)
- Quiplash 2 (Jackbox Party Pack 3) minus Final Lash voting

## run it
* if you want to use Gemini models get a Google Cloud API key from Google AI Studio and set it as `GEMINI_API_KEY`
* if you want to use OpenAI models get an OpenAI API key from the OpenAI platform and set it as `OPENAI_API_KEY`
* if you want to use xAI models get an xAI key from the xAI console and set it as `XAI_API_KEY`
* `npm install`
* `node index.js XXXX`

if you (or others) want to play with the AI, join before you add the AI

## for best results
* feel free to tweak the models used in `models.json`
* i've found that gemini performs the worst at this. grok > openai > gemini
* keep in mind that reasoning or non-"fast" models will also probably perform pretty bad
* grok... is grok

## license
agpl-3.0-only

if i catch you doing some 24/7 stream of this i will slap you in minecraft