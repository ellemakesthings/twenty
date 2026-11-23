// The 20 Business slots, in trip order. Every Business city fills these, one phrase per slot.
// Plan: plan/business-pack.md
window.SLOTS = {
business: [
 { id: "address",     arc: "arrive", en: "To this address, please",            intent: "Get from the airport to where you're going" },
 { id: "reservation", arc: "arrive", en: "I have a reservation",               intent: "Check in" },
 { id: "restroom",    arc: "arrive", en: "Where's the restroom?",              intent: "The one you always need" },
 { id: "hello",       arc: "meet",   en: "Good morning / Hello (formal)",      intent: "Greet everyone in the room" },
 { id: "meet",        arc: "meet",   en: "Nice to meet you",                   intent: "First handshake" },
 { id: "iam",         arc: "meet",   en: "I'm … from …",                       intent: "Name and company" },
 { id: "card",        arc: "meet",   en: "Here's my card",                     intent: "The card exchange" },
 { id: "appointment", arc: "meet",   en: "I have a meeting with …",            intent: "Tell reception who you're here for" },
 { id: "late",        arc: "room",   en: "Sorry I'm late",                     intent: "Recover the first minute" },
 { id: "repeat",      arc: "room",   en: "Could you say that again?",          intent: "Keep up without faking it" },
 { id: "slow",        arc: "room",   en: "A little slower, please",            intent: "Set the pace" },
 { id: "little",      arc: "room",   en: "My Spanish / Chinese is basic",      intent: "Buy patience early" },
 { id: "agree",       arc: "room",   en: "Sounds good",                        intent: "Say yes" },
 { id: "checkback",   arc: "room",   en: "Let me check and get back to you",   intent: "Say not yet (or no) without saying no" },
 { id: "thanks",      arc: "dinner", en: "Thank you for your time",            intent: "Close the meeting well" },
 { id: "cheers",      arc: "dinner", en: "Cheers!",                            intent: "The toast" },
 { id: "delicious",   arc: "dinner", en: "This is delicious",                  intent: "Compliment the host's choice" },
 { id: "bill",        arc: "dinner", en: "The check, please",                  intent: "Ask for the bill" },
 { id: "keepintouch", arc: "leave",  en: "Let's stay in touch",                intent: "Swap the app everyone actually uses" },
 { id: "lookforward", arc: "leave",  en: "Looking forward to working together", intent: "The goodbye that sets up the next trip" }
]
};
