const defaultSiteContent = {
  brand: {
    name: 'Glory',
    accent: 'Fitness',
    description:
      'Transform your body, transform your life with expert coaching, modern equipment, and a supportive fitness community.',
  },
  contact: {
    ownerPhone: '07947149829',
    displayPhone: '07947149829',
    email: 'gloryfitness@gmail.com',
    address:
      'Balajinagar, Sangli, Sangli Miraj Kupwad, Balajinagar Get No3, Kupwad Midc Road, Wanlsswadi, Sangli-416414, Maharashtra',
    hours: 'Mon-Fri: 5AM-11PM | Sat-Sun: 6AM-10PM',
  },
  hero: {
    badge: 'Start Your Fitness Journey Today',
    title: 'Transform Your Body,',
    highlight: 'Transform Your Life',
    description:
      'Join Glory Fitness Gym and experience world-class training facilities, certified personal trainers, and a supportive community dedicated to helping you achieve your fitness goals.',
    backgroundImage: '/mainimg.avif',
    stats: [
      { value: '500+', label: 'Active Members' },
      { value: '15+', label: 'Expert Trainers' },
      { value: '10+', label: 'Years Experience' },
    ],
  },
  features: [
    {
      icon: 'award',
      title: 'Certified Trainers',
      description:
        'Our trainers are internationally certified with years of experience in fitness coaching.',
    },
    {
      icon: 'dumbbell',
      title: 'Modern Equipment',
      description:
        'State-of-the-art gym equipment from leading brands for optimal workout experience.',
    },
    {
      icon: 'apple',
      title: 'Diet Plans',
      description:
        'Personalized nutrition plans designed by experts to complement your fitness goals.',
    },
    {
      icon: 'user-check',
      title: 'Personal Training',
      description:
        'One-on-one sessions with dedicated trainers for personalized attention and faster results.',
    },
  ],
  plans: [
    {
      name: 'Basic',
      price: 600,
      duration: 'month',
      features: [
        'Access to gym equipment',
        'Locker room access',
        'Free parking',
        'Basic fitness assessment',
      ],
      popular: false,
    },
    {
      name: 'Standard',
      price: 2000,
      duration: 'month',
      features: [
        'All Basic features',
        'Group fitness classes',
        'Diet plan consultation',
        'Personal trainer (2x/month)',
        'Sauna & steam room',
      ],
      popular: true,
    },
    {
      name: 'Premium',
      price: 4000,
      duration: 'month',
      features: [
        'All Standard features',
        'Unlimited personal training',
        'Custom workout plans',
        'Nutrition coaching',
        'Priority booking',
        '24/7 gym access',
      ],
      popular: false,
    },
  ],
  trainers: [
    {
      name: 'Robert Awale',
      specialization: 'Strength & Conditioning',
      image: '/Robert Awale.jpg',
      social: { instagram: '#', twitter: '#' },
    },
    {
      name: 'Ektaa Mohite',
      specialization: 'Yoga & Zumba',
      image: '/ektaa mohite.jpg',
      social: { instagram: '#', twitter: '#' },
    },
    {
      name: 'Sussen Thorat',
      specialization: 'Nutrition & Weight Loss',
      image: '/susen thorat.jpg',
      social: { instagram: '#', twitter: '#' },
    },
    {
      name: 'Vikas Gavandi',
      specialization: 'Yoga & Pilates',
      image: '/vikas gavandi.jpg',
      social: { instagram: '#', twitter: '#' },
    },
  ],
  gallery: [
    {
      src: '/gym1.jpeg',
      alt: 'Glory Fitness gym entrance',
      span: 'col-span-2 row-span-2',
    },
    {
      src: '/gym2.jpeg',
      alt: 'Gym workout area',
      span: 'col-span-1 row-span-1',
    },
    {
      src: '/gym3.jpeg',
      alt: 'Strength training section',
      span: 'col-span-1 row-span-1',
    },
    {
      src: '/gym4.jpeg',
      alt: 'Personal training session',
      span: 'col-span-1 row-span-1',
    },
    {
      src: '/gym5.jpeg',
      alt: 'Gym cardio zone',
      span: 'col-span-2 row-span-1',
    },
  ],
  testimonials: [
    {
      name: 'Priti Sutar',
      role: 'Member for 2 years',
      image: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wCEAAkGBwgHBgkIBwgKCgkLDRYPDQwMDRsUFRAWIB0iIiAdHx8kKDQsJCYxJx8fLT0tMTU3Ojo6Iys/RD84QzQ5OjcBCgoKDQwNGg8PGjclHyU3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3Nzc3N//AABEIAJQAlAMBIgACEQEDEQH/xAAcAAABBQEBAQAAAAAAAAAAAAAAAQQFBgcDAgj/xAA8EAABAwIDBQQHCAIBBQAAAAABAAIDBBEFEiEGEzFBUSJhcYEHFDJCkaHBFSNSYrHR8PFD4cIWFyQzov/EABkBAAIDAQAAAAAAAAAAAAAAAAAEAQIDBf/EACMRAAICAgMAAgIDAAAAAAAAAAABAhEDIRIxQTJRBCITI6H/2gAMAwEAAhEDEQA/ANAa2y9JUJoRBFkqEAJZFkqEAJZFkqEAIlQDc2XgyxtF3PaB1JsEEnRIuDayB7sscjXHuK9se17uyQdEEHRCEqAEKSyVCAEXktC92SWQBxMeqF2slQAWRZCVAAhCEACEIQALw42B0JPKy9nqqttrtPHglJu4rPrJRaNn4R+IobpWCTbpDvHNoqLCWlksoM5HsdPFUKt2+yGQB1xJoXG2vcByVIr6yuxiv3URfLK43NuJP7KVpNhMUniBmDLnW4KWnlXo9iwtLSGdXtRVsq99BLIAeWcq5YB6Sd1E37TgztbYOdG7tN8lWhsnU0c+7bQS1Dx8PNNcVwisYb1tLLAOAtDoPgqxyfTLSw/aN0wbGaLGaRlRh87JWOGtjqO49CpJfO2CVmI7N1zK6imvHoHjMcrgfxBbjszj9Nj+HtqYOxKNJYidWO/ZMRnYnPHxJhCEK5mCRKhACIQhACoQlCAEQlQgAQUBB0QAwxrEocJw2orag9iJhNuZPILAcaxafEKqeuqTeaUm35eg8B9FdvSzjmethwqF/YiAfKAdMx4A/wA6KkUNCauriiIBAF5PD+ArDJLY3gh/pcvR3gHq9M2plb9/N2iTxaOQWk01MGNbcXCi9nqUshZwGnDorLBEMuq5zuUrZ2IpQjSBtLG6xEY8Us+ERVLPvWNc0ciE5ja4HTgnUbX5CTwV1BNGcptGT7c7HRUrZK7CIA0j/wB0I4SDn5qmbMYzPgOKRVkLi6ndpLH+OM/UfRb7WRtka5rwCDxFlhO02HNw/aOvw5rMsb27+EDodSPC61wyd8RfPjTVm2008dTBHPC7NFI0OY7qF0VH9FeJuqMGdQzuJkpj2ATqGHW3lqrzwT6do5UlToRCVCkqIhCEAKhCEACEIQAXXCplEUT5HcGAldVWtvsQ+z9ma57T23xFrD3nT6qG6IW3RiuK1jsUxqpqnku3spIP5b2H0UjhrK44ju8PDBI613ScAB/ZURhsYEkVzckiyevkq4MQAgcWOcA3Mb2aOfBKybo6WNUy/wANftfQMDnxUtQ0G5ykfBWbBcfqahuWuhZDJ0aVQcFgxQ4u6Geqz0Dmg792QiPr2faPTkpORtXDPTse77/e5Wag523/AE8dUrNMex7+zUm1LhA2QC9wbKDrdpMcZmjoaSne4cN4/wD2pl8RZhsULfdbYkLLNp3YzBPVOoHjNERuorm8gvqURlK9A4xabZcG1m10kJmmo6Xru2vAJ/niqLt5UNqsdwOsDHRueJIZY3ixaeBBUpTYxtBTUsFVMyR0b3lnq7m/eNFh2iLmwve2o5KP9KLHmmwbFMhZ98M1+INv9LROp7M5L+u0N9hao4djkQc6zJZHRHvB4fRbCNRe6wuAlkjZG6OzZm+K2vDagVVDBOP8jA5PQfhy863Y6QkSq5iIhCEECoSIQVsEIQggR3fwWbemGsDcNgpRoXv/AE/2tHkNh4rHPS1OZ8Spos3Zs4j46fX4quT4s1wq5oqNDYPZf3A742WsbJ4dRVVI0VFOxzjqSVklMQw3tfU3+F1pmxWLx3lp3kB7XWCSy/E634/zLvFgtHC3NHC0adOCrlVHHU4/HDFo5jgSrNUYpHDROcw3flNh5LM6bGMQo8VhnkpHGziXuAuXa8kt2O9GxMa9sYBF281xqcJoqyzp6dryODhxUVSbQVtdRtkpqBznAf5Ozfu4Kco53injkniMWYXMbj7JVoKmZyvsbxYNSMcMsZcB15Kpelyhjk2QeRo6Koic3zeG/wDJaBJMwtGUWWfelKtZ9kR0eYEzzsJHcwh36gK6S5Izk24OzOGjK5rQdOA+H9rVdiKr1jA42k6xnL4LJXvILPPgr/6M6k7qop3H2SD4p2DpnNzq4F9QkBSrYTBCRCAsS6UFeUqCoqLpLpCpA4VshZCXDjew8SsR9Ik4k2hkaDpG1rAOi2fEXXdbk1pKwXauUS41VOOt5T8tFll+Jv8Ajq5NjBujgOp/XRS2F1O4xVz85aTJdRH+Vl9bWNuq8y1O6q2vJ7MgB8CNPol5K4j8JcZGvYjPNTUTJ46d07SLjI7gFH4djU0jmyQ4JLLkOoINx5AFR+C42Zm00UkhdGRl4+z0Voo8Iqm1O/pC0F3O9kq9HTxtN2yYoNqAw5YsMq7nVzS03HdwUi3HYKxjmMhqmuAu5rqd9gfGyb0FNiTTlqmhzPyHRScloYQ0DLpwCG9BNQv9Uc453Ppw93ZuOBWQ7bYr9o448RvzRU/Yb3nmVa9sdovs+gfTwvG/f2Rb3e9ZpZwaXu9t2uvRbYIeieeXiFkJGTXvVp2AqzBi7A46TAgDvVXkvnj4ewSnuDzGmrIJmnVjwR5FMLsVmrjRubCCAQV7umlFKJqaOVhuHNBCcpg5r0z1dC83SqQs8oSIUEChBSIJ0QBF4rK2Gknnfo1jHXv04fqvn7E3mWplkJuS6/xK3HbuoEGz0rC4B072wgdxN3W8gVhdW4uc46WJ0WObdDf4ypMIj/5De8sHzTSrGaD80bibd3P9F0DjvRl4ht/MXXWrAbJvQ27XdruIPH5rNG7OWE4lLSTMOa7QdQtj2U2so6uNgdMxrwLFrnAELFWU4Juw6XVywHAfWg1z476cQUvlSG8EpG1U+01Hu3b2eJjW83PAVN2r9IlHFmhwsmpkvYOaOx8VHf8AT8McRzRjzN1WMfp4qa27FrclSKTdGk20tDN9VU4lVGerdmlc67rDRt+Xw/VJO4ZyTwbYfUpInCKFhce1a7j+Y/2ub3Xc7T3r2/ngnkqQk229nh0+aSHlplI6EEpxTS5agXPvde66iKkujc9p1sQ9tuadRzCSJ0jSAR8io9Dw2/Y2r3+EtBdcxuIsrAFnvo3xEPD4X2u6ziOh4fQfFaCFvF2hDLGpHpCRCsZHlIkui6AFQXADzSKH2kxH1KnbGyYRTS8HngxvMqspKKtloQc3SK96Qq1h3cR13ET5Ce8jKPlmWPyHPHfmHKy7Z4yKqqmZBI98dmtEjzcuAFz8bn4qqwO3rZG37/h/SWc+Wx+OP+NULSlpqBmNrghP2sM2Hui/ywHsjq0qKkvDMHEdlxupB0ziGVEfEdl3gpJHGB0rKmcwjiWXC0jZ6n3EQDiRZUXZCNtXtPBHGcu9aRbv4rQJ2y4a9zJW6A/FKZ+x3B0OsQkbHEbak9VRMcbnzu6cVbqtkssbSWkHiq9W0cj6CrltcX+QVMWmXybRUw51S9zWHg7UJxKwss5490Nd3EcL/JMIA5tS+O+Rx1bfqL6LqMUk3ojkjzX7JDRe6d5OxKlR7cInsa1zbfhI5fzokhoZGEuic19zZzeFwnzsErp92aSkqA+Vt2xhlyRa/s8Rp1Tij2U2lmfGxlNJBvBduchht1HO3kpZA72SxL7IxmKSozMiuGPzDgDz/RabW7Z4FSs7NfHPIRdsUJzOPkFT8H9HEVZklx7Fa6Nznhpa1ga3ze4+PJWT/trgcNzTx1IDTlMjZOfloVaE60Y5IJ/swpsVxSujM8k9NQ5j2YHuBcByvqhOoNj8PiZlbPUkXvq4fskWvFi/OBYEt15Rey0MDnVVAp485aXEmzQOZWebaVpgka+eQuGoMMmlydNO4aq71dVC6qy3sKUZ3EG4zEaArENpcSlr8QmlfIXiNxawEW59ElllylXh08EFCF+sjKz70uc3g7U25JlSndVANuzex89F2a7Uku0XVtP2I9NXG58FKWiXsBF6xTSRcZI/Z6lNYpXwi1tDxBTh0hp3b0e1m4dU4dTsmZvYtGyagH3SVLIHuAPkpsQpquiZvXxuz7txsQf6Wjz4l9tVMBMIa3jcD2u4qm4Jhe8ELgcsrb2fxBtyKt2ydMI6+Xe5WG2ZzHe6eF0tkdjmNcVsmZ6WYscS3gFETBlLE6KaIua4ZSOquhjMhecpa0DXOMoP7+SjdwypqC5ji2BjSHnd3c53MAfL6qsMb9CeaPhkuKYS6t3klJA9u6bZ8vukgaeZA+Sl9gdl5H4hTV1TndE7WN4b2W/iLjw0HerltQWilFPDRNhnneKZkY0yt5lxtoct9OS9UeIw0FHBh0EjmyTPzbuMljGk8CSfa4jS3tad6Y6F75Mnp5KenZN9mUsbcpDXvI7Tbi4cdLu0LezyBBPROKDDJ6YU9U8NnqKo2ySyu0Gt7mxF+fC11zpaMYaJpaaV81aXuY6Vz3O7Vh2QPePK9+vgpCTFGwQ+qYczeVLw54NzlBHEjmdf7R30ZtqI1r43tw6aWue2Eb8Wa8Zi5regAFzxXuGvlq6F1RQUkYY1h3cQF5XEWuNdG6ZevHiozEYH1c85ne6eB7Nw+R9hlkIFuA7IBsmOCTPpW4nDUNkfGYRpFZrgQ09gfmyi/LyVklRfi2tlgbJEBd01mnVheCC5vI2tohNMNpZhQwj1hlsjSBNG57mgi9rjS2vBCOWXxor/AA4fUOLpWjMbJUJuXRzI9oq2NSSQQYtu3kExlxPO4AWNVxvM8WGhJ+aEJBHXl6MaFokqQH681JueXTgcNLaIQtUZ+DWqaHVIYR2WgEeN1OV8EdLihihFmAAAIQhlol82RooZsNa97blob8yrruYcLqqptLDHmjhLg97buv8AwJELOK0ybbm0xKhzoK6KpjNpqoOD3kAluobdp5Gyl/VI8Pd6tSuexr2Oc52a7nEW5oQhFJ6aM820e6LF6NoIN3usSB2R0C77NwQSbdOpdyxsVLFPJGBf2g1ov/8AZ+SEKWaS1EteAvdNiFfhb3O9UhvLkBtnJ5OPMacF2go4aaKrrom2nMgF76BreA8NEIV49GOL08YLSMkwWOQveJJ7hz2kAjTNcd4PNQRlmFNU1BlJmnje90mVoddpAFiBfgShChmiLHT4dAI/fIuQBmsGgaAC3KwSoQpBn//Z',
      content:
        'Glory Fitness completely transformed my lifestyle. The trainers are incredibly supportive and the facilities are top-notch. I have lost 10 kg and feel stronger than ever!',
      rating: 5,
    },
    {
      name: 'Unmesh Rawal',
      role: 'Member for 1 year',
      image: '/placeholder-user.jpg',
      content:
        'The personalized training programs and nutrition guidance have been game-changers. The community here is so welcoming and motivating.',
      rating: 5,
    },
    {
      name: 'Rohit Deshmukh',
      role: 'Member for 6 months',
      image: '/placeholder-user.jpg',
      content:
        'Best gym I have ever been to. The equipment is always clean and well-maintained. The group classes are challenging but fun!',
      rating: 5,
    },
  ],
  socials: [
    { icon: 'facebook', href: '#', label: 'Facebook' },
    { icon: 'instagram', href: 'https://www.instagram.com/glory_fitness_gym_health_club?igsh=MThsaTdud3RtbnowYQ==', label: 'Instagram' },
    { icon: 'twitter', href: '#', label: 'Twitter' },
    { icon: 'youtube', href: '#', label: 'YouTube' },
  ],
};

function isObject(value) {
  return value && typeof value === 'object' && !Array.isArray(value);
}

function mergeSiteContent(base, override) {
  if (Array.isArray(base)) {
    return Array.isArray(override) && override.length ? override : base;
  }

  if (!isObject(base)) {
    return override ?? base;
  }

  const result = { ...base };

  for (const key of Object.keys(base)) {
    result[key] = mergeSiteContent(base[key], override?.[key]);
  }

  if (isObject(override)) {
    for (const key of Object.keys(override)) {
      if (!(key in result)) {
        result[key] = override[key];
      }
    }
  }

  return result;
}

function buildGoogleMapsEmbedUrl(address) {
  const query = encodeURIComponent(address);
  return `https://www.google.com/maps?q=${query}&output=embed`;
}

export { buildGoogleMapsEmbedUrl, defaultSiteContent, mergeSiteContent };
