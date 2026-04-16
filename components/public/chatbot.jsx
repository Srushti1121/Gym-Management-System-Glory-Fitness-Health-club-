'use client';
import { useEffect, useRef, useState } from 'react';

const initialMessages = [
  {
    sender: 'bot',
    text: 'Hi there! I’m your Glory Fitness guide. Ask me about membership, timings, facilities, trainers, location, or how to join.',
  },
];

function formatPlansArray(plans) {
  const formatted = plans
    .map((plan) => {
      const features = plan.features
        .map((feature) => `        '${feature}',`)
        .join('\n');
      return `    {
      name: '${plan.name}',
      price: ${plan.price},
      duration: '${plan.duration}',
      features: [
${features}
      ],
      popular: ${plan.popular},
    },`;
    })
    .join('\n');
  return `plans: [\n${formatted}\n  ],`;
}

function getBotResponse(question, contact, plans) {
  const text = question.trim().toLowerCase();

  const greetingPattern = /^(hi|hello|hey|good morning|good afternoon|good evening)/;
  const thanksPattern = /(thank|thanks|thank you|thx|appreciate)/;
  const exactPlansQuestion = /^(what are (your|the) (membership )?plans\??|tell me (about )?(your|the) plans\??|show me (your )?plans\??|plan details\??|membership options\??)$/;
  const membershipPattern = /plans?|pricing|price|membership|fee|cost/;
  const timingPattern = /time|timing|open|hours|when/;
  const facilitiesPattern = /cardio|strength|yoga|facility|facilities|equipment|classes|studio|workout|group class|training area/;
  const trainerPattern = /trainer|coach|expert|staff|personal/;
  const trainerContactPattern = /contact.*trainer|trainer.*contact|contact them|contact.*coach|coach.*contact|reach.*trainer|reach.*coach|talk.*trainer|talk.*coach/;
  const locationPattern = /location|where|address|located/;
  const contactPattern = /contact|reach|phone|email|call|message/;
  const joinPattern = /join|sign up|register|start|enroll/;

  if (greetingPattern.test(text)) {
    return 'Hello! I’m your Glory Fitness guide. Ask me anything about plans, timings, trainers, facilities, or how to join.';
  }

  if (exactPlansQuestion.test(text) && plans && plans.length) {
    return formatPlansArray(plans);
  }

  if (thanksPattern.test(text)) {
    return 'You’re welcome! If you want, I can also share details on membership plans, gym hours, or how to start today.';
  }

  if (trainerContactPattern.test(text)) {
    return 'You can contact our trainers through the gym reception or by using the contact section on our website. We’ll connect you with the coach who matches your goals.';
  }

  if (membershipPattern.test(text)) {
    if (plans && plans.length) {
      const summary = plans
        .slice(0, 3)
        .map((plan) => `${plan.name} ₹${plan.price}/${plan.duration}`)
        .join(', ');
      return `We offer plans such as ${summary}. Visit the plans section to compare features and choose the best fit.`;
    }
    return 'We offer flexible plans like Basic, Standard, and Premium to suit your pace and goals. Check the plans section for details and choose the one that fits your fitness journey.';
  }

  if (joinPattern.test(text)) {
    return 'You can join through our website or visit the gym directly to get started. Our team will help you choose the best plan and begin your fitness journey.';
  }

  if (timingPattern.test(text)) {
    const hours = contact?.hours;
    if (hours) {
      return `Our gym hours are ${hours}. We keep the energy high so you can train when it suits you best.`;
    }
    return 'Our gym hours are 6 AM to 10 PM, Monday to Saturday. We keep the energy high so you can train when it suits you best.';
  }

  if (facilitiesPattern.test(text)) {
    return 'Glory Fitness Gym has cardio, strength training, yoga, group classes, and modern equipment for a complete workout. It’s a great place to train, recover, and stay motivated.';
  }

  if (trainerPattern.test(text)) {
    return 'We have certified trainers for strength, cardio, nutrition, yoga, and personal coaching. They support every level of fitness with friendly guidance and smart plans.';
  }

  if (locationPattern.test(text)) {
    const address = contact?.address;
    if (address) {
      return `We are located at ${address}. Please check the contact section for full details and directions.`;
    }
    return 'We are located in your city. Please check the contact section for exact location details.';
  }

  if (contactPattern.test(text)) {
    const phone = contact?.displayPhone || contact?.ownerPhone;
    const email = contact?.email;
    if (phone && email) {
      return `You can reach us by phone at ${phone} or email at ${email}. We’re excited to help you join Glory Fitness Gym!`;
    }
    return 'Please use the contact section on our website to reach us. We’re here to help you get started.';
  }

  return 'Please contact our admin for more details.';
}

const quickReplies = [
  'What are your membership plans?',
  'What facilities do you offer?',
  'What are your timings?',
  'How can I join?',
  'Where is the gym located?',
];

export function Chatbot({ contact }) {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  const addMessage = (messageText, sender = 'bot') => {
    setMessages((current) => [...current, { sender, text: messageText }]);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    addMessage(trimmed, 'user');
    addMessage(getBotResponse(trimmed, contact, plans), 'bot');
    setInput('');
    setOpen(true);
  };

  const handleQuickReply = (question) => {
    addMessage(question, 'user');
    addMessage(getBotResponse(question, contact, plans), 'bot');
    setOpen(true);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3">
      {open && (
        <div className="w-80 max-w-xs rounded-3xl border border-primary/20 bg-white/95 shadow-2xl backdrop-blur-xl text-slate-900 dark:bg-slate-950 dark:text-slate-100">
          <div className="flex items-center justify-between rounded-t-3xl bg-primary/10 p-4">
            <div>
              <p className="font-semibold text-sm text-primary">Glory Fitness Bot</p>
              <p className="text-xs text-muted-foreground">Ask me anything about the gym</p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-full bg-slate-100 p-1 text-slate-600 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              aria-label="Close chat"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2 border-b border-slate-200 px-4 py-3 dark:border-slate-700">
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => handleQuickReply(reply)}
                  className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:bg-primary/10 hover:text-primary dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>
          <div className="max-h-60 space-y-3 overflow-y-auto px-4 py-3">
            {messages.map((message, index) => (
              <div key={`${message.sender}-${index}`} className={message.sender === 'bot' ? 'rounded-2xl bg-slate-100 p-3 text-sm text-slate-800 dark:bg-slate-900 dark:text-slate-100' : 'ml-auto rounded-2xl bg-primary/10 p-3 text-sm text-slate-900 dark:text-slate-100'}>
                {message.text}
              </div>
            ))}
            <div ref={chatEndRef} />
          </div>
          <form onSubmit={handleSubmit} className="border-t border-slate-200 px-4 py-3 dark:border-slate-700">
            <label htmlFor="chat-input" className="sr-only">Type your question</label>
            <div className="flex gap-2">
              <input
                id="chat-input"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                placeholder="Ask about plans, timings, trainers..."
              />
              <button
                type="submit"
                className="inline-flex h-10 items-center rounded-2xl bg-primary px-4 text-sm font-medium text-white transition hover:bg-primary/90"
              >
                Send
              </button>
            </div>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-3 text-sm font-semibold text-white shadow-xl shadow-primary/30 transition hover:bg-primary/90"
      >
        <span>Chat with us</span>
        <span aria-hidden="true">💬</span>
      </button>
    </div>
  );
}
