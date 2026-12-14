const { createApp, ref, computed, onMounted, onUnmounted } = Vue;

const PhotoLightbox = {
    props: { item: { type: Object, required: true } },
    emits: ['close', 'prev', 'next'],
    template: `
    <teleport to="body">
        <div class="lightbox" @click.self="$emit('close')" role="dialog" aria-modal="true" aria-label="Photo viewer">
            <button class="lb-btn lb-close" @click="$emit('close')" aria-label="Close">✕</button>
            <button class="lb-btn" @click="$emit('prev')" aria-label="Previous photo">‹</button>
            <figure class="m-0 text-center">
                <img :src="item.src" :alt="item.alt">
                <figcaption class="mt-2">{{ item.alt }}</figcaption>
            </figure>
            <button class="lb-btn" @click="$emit('next')" aria-label="Next photo">›</button>
        </div>
    </teleport>`
};

const PhotoGallery = {
    components: { PhotoLightbox },
    setup() {
        const videos = ['contemporary', 'femme', 'female_dancehall'];
        const photos = [
            ['exhibit_one.jpg', 'Geloy Concepcion Things You Wanted To Say But Never Did Exhibition'],
            ['flowers.jpg', 'Lilies'],
            ['exhibit_two.jpg', 'Exhibition at Chino Roces Modeka Art Gallery'],
            ['photobooth_four.jpg', 'Photobooth with Pen, Sai, and Wayne'],
            ['photobooth_one.jpg', 'Photobooth with Gwen'],
            ['photobooth_two.jpg', 'Photobooth with Veris & Euni'],
            ['photobooth_three.jpg', 'Photobooth with Ash'],
            ['dance.jpg', 'Unfold Studios All Styles Camp Vibe Lab B1'],
            ['host.jpg', 'Hosting the Mini Organization Fair with Veris'],
            ['cs_fam.jpg', 'CS251 Family Photo'],
            ['cs_princess.jpg', 'Three princesses of CS251'],
            ['barista.jpg', 'Me as a Part-Time Barista at a Local Cafe'],
            ['bear_latte.png', 'Hot White Mocha latte with bear art I made'],
            ['melody_latte.jpg', 'Hot Macademia Nut Latte with bear art I made'],
            ['latte.jpg', 'Hot Spanish Latte with latte art I made'],
            ['capybara_latte.jpg', 'Hot Champion Latte with capybara art I made']
        ];
        const items = [
            ...videos.map(v => ({ type: 'video', src: 'videos/' + v + '.mp4', alt: v })),
            ...photos.map(([file, alt]) => ({ type: 'photo', src: 'images/' + file, alt }))
        ];
        const filters = [{ key: 'all', label: 'All' }, { key: 'video', label: 'Videos' }, { key: 'photo', label: 'Photos' }];

        const filter = ref('all');
        const shown = computed(() => items.filter(i => filter.value === 'all' || i.type === filter.value));
        const photosShown = computed(() => shown.value.filter(i => i.type === 'photo'));

        const current = ref(null);
        const currentItem = computed(() => current.value === null ? null : photosShown.value[current.value]);
        const open = item => { current.value = photosShown.value.indexOf(item); };
        const close = () => { current.value = null; };
        const step = d => { const n = photosShown.value.length; current.value = (current.value + d + n) % n; };

        const onKey = e => {
            if (current.value === null) return;
            if (e.key === 'Escape') close();
            if (e.key === 'ArrowLeft') step(-1);
            if (e.key === 'ArrowRight') step(1);
        };
        onMounted(() => window.addEventListener('keydown', onKey));
        onUnmounted(() => window.removeEventListener('keydown', onKey));

        return { filters, filter, shown, currentItem, open, close, step };
    },
    template: `
    <div>
        <div class="btn-group mb-3">
            <button v-for="f in filters" :key="f.key" type="button" class="btn btn-outline-rose"
                    :class="{ active: filter === f.key }" @click="filter = f.key">{{ f.label }}</button>
        </div>
        <div class="row g-3">
            <div v-for="item in shown" :key="item.src" class="gallery-item"
                 :class="item.type === 'video' ? 'col-12 col-md-4' : 'col-6 col-md-4 col-lg-3'">
                <video v-if="item.type === 'video'" class="gallery-video" controls>
                    <source :src="item.src" type="video/mp4">
                </video>
                <img v-else :src="item.src" :alt="item.alt" class="gallery-image" loading="lazy" @click="open(item)">
            </div>
        </div>
        <photo-lightbox v-if="currentItem" :item="currentItem" @close="close" @prev="step(-1)" @next="step(1)"></photo-lightbox>
    </div>`
};

const GuestbookEntry = {
    props: { entry: { type: Object, required: true } },
    template: `
    <div class="card hobby-card gold mb-3"><div class="card-body">
        <div class="d-flex justify-content-between flex-wrap gap-1">
            <b class="pink">{{ entry.name }}</b>
            <span class="stars" :aria-label="entry.rating + ' out of 5'">{{ '♥'.repeat(entry.rating) + '♡'.repeat(5 - entry.rating) }}</span>
        </div>
        <p class="mb-1 mt-2">{{ entry.message }}</p>
        <small class="soft">Favorite part: {{ entry.favorite }} · {{ entry.date }}</small>
    </div></div>`
};

const GuestbookForm = {
    components: { GuestbookEntry },
    setup() {
        const sections = ['About Me', 'Education', 'Achievements', 'Skills', 'Hobbies', 'Goals', 'Gallery'];
        const blank = () => ({ name: '', rating: 0, favorite: '', message: '' });
        const form = ref(blank());
        const submitted = ref(false);
        const entries = ref([]);
        try { entries.value = JSON.parse(localStorage.getItem('guestbook') || '[]'); } catch (e) {}

        const errors = computed(() => ({
            name: !form.value.name.trim(),
            rating: form.value.rating === 0,
            favorite: !form.value.favorite,
            message: !form.value.message.trim()
        }));
        const valid = computed(() => !Object.values(errors.value).some(Boolean));
        const average = computed(() => entries.value.length
            ? (entries.value.reduce((sum, e) => sum + e.rating, 0) / entries.value.length).toFixed(1)
            : null);

        const save = () => { try { localStorage.setItem('guestbook', JSON.stringify(entries.value)); } catch (e) {} };

        function submit() {
            submitted.value = true;
            if (!valid.value) return;
            entries.value.unshift({
                name: form.value.name.trim(),
                rating: form.value.rating,
                favorite: form.value.favorite,
                message: form.value.message.trim(),
                date: new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
            });
            save();
            form.value = blank();
            submitted.value = false;
        }
        function clearAll() {
            if (confirm('Clear all guestbook entries saved in this browser?')) { entries.value = []; save(); }
        }

        return { sections, form, submitted, errors, entries, average, submit, clearAll };
    },
    template: `
    <div class="row g-4">
        <div class="col-lg-5">
            <form @submit.prevent="submit" novalidate>
                <div class="mb-3">
                    <label for="gbName" class="form-label">Your name</label>
                    <input id="gbName" v-model="form.name" maxlength="40" class="form-control" :class="{ 'is-invalid': submitted && errors.name }">
                    <div v-if="submitted && errors.name" class="text-danger small mt-1">Please enter your name.</div>
                </div>
                <div class="mb-3">
                    <label class="form-label">How much do you like my website?</label>
                    <div>
                        <button v-for="n in 5" :key="n" type="button" class="rate" :aria-label="n + ' out of 5'" @click="form.rating = n">{{ n <= form.rating ? '♥' : '♡' }}</button>
                    </div>
                    <div v-if="submitted && errors.rating" class="text-danger small mt-1">Please pick a rating.</div>
                </div>
                <div class="mb-3">
                    <label for="gbFav" class="form-label">Which part was your favorite?</label>
                    <select id="gbFav" v-model="form.favorite" class="form-select" :class="{ 'is-invalid': submitted && errors.favorite }">
                        <option value="" disabled>Choose one...</option>
                        <option v-for="s in sections" :key="s" :value="s">{{ s }}</option>
                    </select>
                    <div v-if="submitted && errors.favorite" class="text-danger small mt-1">Please choose a section.</div>
                </div>
                <div class="mb-3">
                    <label for="gbMsg" class="form-label">Leave a message</label>
                    <textarea id="gbMsg" v-model="form.message" rows="3" maxlength="200" class="form-control" :class="{ 'is-invalid': submitted && errors.message }"></textarea>
                    <div class="d-flex justify-content-between mt-1">
                        <span v-if="submitted && errors.message" class="text-danger small">Please write a message.</span>
                        <small class="soft ms-auto">{{ form.message.length }}/200</small>
                    </div>
                </div>
                <button class="btn btn-rose" type="submit">Sign the guestbook ♡</button>
            </form>
        </div>
        <div class="col-lg-7">
            <div class="d-flex justify-content-between align-items-center mb-3">
                <h3 class="serif pink mb-0">Guestbook ({{ entries.length }})</h3>
                <span v-if="average" class="soft">Average: {{ average }} / 5 ♥</span>
            </div>
            <p v-if="!entries.length" class="soft">Be the first to sign my guestbook ♡</p>
            <guestbook-entry v-for="e in entries" :key="e.date + e.name + e.message" :entry="e"></guestbook-entry>
            <button v-if="entries.length" type="button" class="btn btn-outline-rose btn-sm" @click="clearAll">Clear entries</button>
        </div>
    </div>`
};

createApp(PhotoGallery).mount('#galleryApp');
createApp(GuestbookForm).mount('#guestbookApp');
