'use client';
import { useState } from 'react';
import { addDoc, collection, getDocs, limit, query, serverTimestamp, where } from 'firebase/firestore';
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { db } from '@/lib/firebase';
import { buildGoogleMapsEmbedUrl } from '@/lib/site-content';
import {
    cleanString,
    formatIndianPhone,
    getFirstError,
    validateEmail,
    validateMessage,
    validateName,
    validatePhone,
} from '@/lib/validation';
export function ContactSection({ brand, contact }) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        message: '',
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [submitError, setSubmitError] = useState('');
    const [lookupEmail, setLookupEmail] = useState('');
    const [lookupError, setLookupError] = useState('');
    const [lookupLoading, setLookupLoading] = useState(false);
    const [lookupResults, setLookupResults] = useState([]);
    const contactInfo = [
        {
            icon: MapPin,
            title: 'Location',
            content: contact?.address,
        },
        {
            icon: Phone,
            title: 'Phone',
            content: contact?.displayPhone,
        },
        {
            icon: Mail,
            title: 'Email',
            content: contact?.email,
        },
        {
            icon: Clock,
            title: 'Hours',
            content: contact?.hours,
        },
    ];

    function validateForm(data = formData) {
        const errors = {
            name: validateName(data.name, 'Name'),
            email: validateEmail(data.email),
            phone: validatePhone(data.phone),
            message: validateMessage(data.message),
        };
        setFieldErrors(errors);
        return errors;
    }

    function updateField(field, value) {
        const nextData = { ...formData, [field]: value };
        setFormData(nextData);
        if (fieldErrors[field]) {
            validateForm(nextData);
        }
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitError('');
        const errors = validateForm();
        const firstError = getFirstError(errors);
        if (firstError) {
            setSubmitError(firstError);
            return;
        }
        setIsSubmitting(true);
        try {
            await addDoc(collection(db, 'enquiries'), {
                name: cleanString(formData.name),
                email: cleanString(formData.email).toLowerCase(),
                phone: formData.phone ? formatIndianPhone(formData.phone) : '',
                message: cleanString(formData.message),
                status: 'new',
                source: 'website',
                createdAt: serverTimestamp(),
            });
            setSubmitted(true);
            setFormData({ name: '', email: '', phone: '', message: '' });
            setFieldErrors({});
        } catch (err) {
            console.error('Contact submit failed:', err);
            setSubmitError('Unable to send your message right now. Please call the owner directly.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleLookup = async (e) => {
        e.preventDefault();
        setLookupError('');
        setLookupResults([]);

        const normalizedEmail = cleanString(lookupEmail).toLowerCase();
        const emailError = validateEmail(normalizedEmail);
        if (emailError) {
            setLookupError(emailError);
            return;
        }

        setLookupLoading(true);
        try {
            const enquiryQuery = query(
                collection(db, 'enquiries'),
                where('email', '==', normalizedEmail),
                limit(20)
            );
            const snapshot = await getDocs(enquiryQuery);
            const results = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
            setLookupResults(results);
            if (!results.length) {
                setLookupError('No enquiry found for that email address.');
            }
        } catch (err) {
            console.error('Enquiry lookup failed:', err);
            setLookupError('Unable to look up your enquiry. Please try again later.');
        } finally {
            setLookupLoading(false);
        }
    };

    return (<section id="contact" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <span className="text-primary font-semibold text-sm uppercase tracking-wider">Contact Us</span>
          <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-balance">
            Get in Touch
          </h2>
          <p className="mt-4 text-muted-foreground">
            Have questions? We would love to hear from you. Send us a message or call the owner directly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Contact Info */}
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contactInfo.map((info, index) => (<Card key={index} className="bg-card border-border">
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <info.icon className="w-5 h-5 text-primary"/>
                    </div>
                    <div>
                      <h3 className="font-semibold text-sm">{info.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{info.content}</p>
                    </div>
                  </CardContent>
                </Card>))}
            </div>

            {/* Map placeholder */}
            <div className="aspect-video rounded-lg overflow-hidden bg-secondary">
              <iframe src={buildGoogleMapsEmbedUrl(contact?.address || '')} width="100%" height="100%" style={{ border: 0 }} allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" title={`${brand?.name || 'Glory'} ${brand?.accent || 'Fitness'} Location`}/>
            </div>
          </div>

          {/* Contact Form */}
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              {submitted ? (<div className="text-center py-12">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                    <Send className="w-8 h-8 text-primary"/>
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Message Sent!</h3>
                  <p className="text-muted-foreground">
                    Thank you for reaching out. We will get back to you soon.
                  </p>
                  <Button variant="outline" className="mt-6" onClick={() => setSubmitted(false)}>
                    Send Another Message
                  </Button>
                </div>) : (<form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {submitError && <p className="text-sm text-destructive">{submitError}</p>}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Name</label>
                      <Input placeholder="Your name" value={formData.name} onChange={(e) => updateField('name', e.target.value)} aria-invalid={!!fieldErrors.name} className="bg-secondary border-border"/>
                      {fieldErrors.name && <p className="text-sm text-destructive">{fieldErrors.name}</p>}
                    </div>
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Email</label>
                      <Input type="email" placeholder="your@email.com" value={formData.email} onChange={(e) => updateField('email', e.target.value)} aria-invalid={!!fieldErrors.email} className="bg-secondary border-border"/>
                      {fieldErrors.email && <p className="text-sm text-destructive">{fieldErrors.email}</p>}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Phone (Optional)</label>
                    <Input type="tel" placeholder="9226943001" value={formData.phone} onChange={(e) => updateField('phone', e.target.value)} aria-invalid={!!fieldErrors.phone} className="bg-secondary border-border"/>
                    {fieldErrors.phone && <p className="text-sm text-destructive">{fieldErrors.phone}</p>}
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Message</label>
                    <Textarea placeholder="How can we help you?" rows={5} value={formData.message} onChange={(e) => updateField('message', e.target.value)} aria-invalid={!!fieldErrors.message} className="bg-secondary border-border resize-none"/>
                    {fieldErrors.message && <p className="text-sm text-destructive">{fieldErrors.message}</p>}
                  </div>
                  <Button type="submit" className="w-full" disabled={isSubmitting}>
                    {isSubmitting ? 'Sending...' : 'Send Message'}
                  </Button>
                </form>)}
            </CardContent>
          </Card>
        </div>

        <div className="mt-12">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="space-y-4">
                <div>
                  <h3 className="text-xl font-semibold">Check Your Enquiry Status</h3>
                  <p className="text-sm text-muted-foreground">
                    Enter the email you used to send your message and view any admin reply.
                  </p>
                </div>
                <form onSubmit={handleLookup} className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-4 items-end">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email</label>
                    <Input
                      type="email"
                      placeholder="your@email.com"
                      value={lookupEmail}
                      onChange={(e) => setLookupEmail(e.target.value)}
                      className="bg-secondary border-border"
                    />
                  </div>
                  <Button type="submit" className="h-12" disabled={lookupLoading}>
                    {lookupLoading ? 'Searching...' : 'Find My Reply'}
                  </Button>
                </form>
                {lookupError && <p className="text-sm text-destructive">{lookupError}</p>}
                {lookupResults.length > 0 && (
                  <div className="space-y-4">
                    {lookupResults.map((item) => (
                      <div key={item.id} className="rounded-xl border border-border bg-secondary/50 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div>
                            <p className="text-sm text-muted-foreground">Sent: {item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString() : item.createdAt || 'Unknown'}</p>
                            <p className="font-semibold">Status: {item.status || 'new'}</p>
                          </div>
                        </div>
                        <div className="mt-4 space-y-3">
                          <div>
                            <p className="text-sm font-medium">Your Message</p>
                            <p className="text-sm text-muted-foreground">{item.message}</p>
                          </div>
                          {item.reply ? (
                            <div>
                              <p className="text-sm font-medium">Admin Reply</p>
                              <p className="text-sm text-muted-foreground">{item.reply}</p>
                            </div>
                          ) : (
                            <p className="text-sm text-muted-foreground">No reply has been posted yet.</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>);
}
