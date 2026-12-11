<template>
  <main class="contacts">
    <section>
      <h1>Contact us</h1>
      <p>For questions or feedback, email us at <a href="mailto:team@example.com">team@example.com</a>.</p>
    </section>
  </main>
</template>

<script>
export default {
  name: 'ContactsView'
}
</script>

<style scoped>
.contacts {
  flex: 1;
  width: min(100% - 2rem, 700px);
  margin: 0 auto;
  padding: 3rem 0;
}

section {
  padding: 2rem;
  border-radius: 8px;
  background: #f9f9f9;
}

h1 {
  margin-bottom: 1rem;
}

p {
  line-height: 1.6;
}
</style>
