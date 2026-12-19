# A Victorian catalogue with a modern checkout

The shopfront engraving introduces the store once. The illustrated cloth bindings then carry most of the colour. Parchment, walnut text, burgundy actions and fine brass rules echo a printed catalogue. Cormorant Garamond gives titles their display character. Libre Baskerville keeps longer copy and prices readable. Voucher borders resemble bookplates. A wax seal marks a completed order and stays still when reduced motion is requested.

## Buying a book

Paperback and hardcover prices sit beside a native edition selector. A reader can compare editions without opening a product page. The sort follows the selected price. The bag keeps editions distinct until they match, then combines quantities. The best voucher depends on current savings, so the largest printed percentage does not automatically win.

The checkout keeps the total and action together. A side panel gives desktop readers the breakdown. On phones the amount stays above the author footer while the full breakdown scrolls with the page. An unfinished address or payment blocks submission. A decline leaves the bag intact.

## State and trade-offs

Zustand stores purchase intent. A single pricing module derives the amount whenever intent changes. Bag and checkout share the same breakdown component. Card and UPI inputs stay local to their controls. A synchronous lock closes the gap before React disables Pay. Success captures a frozen copy of the items and amount before clearing the purchased bag. The receipt belongs to one browser history entry. This avoids presenting an old order when someone opens a new confirmation link.

Hash routes simplify static hosting. Local artwork avoids network-dependent covers but increases the initial download. Local storage works for one browser and provides no authoritative order history. A production version would need server pricing, inventory and payment-provider controls. The next usability review should include assistive technology and physical phones with an open keyboard.
