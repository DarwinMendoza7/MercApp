<template>
  <div id="app">
    <router-view></router-view>
  </div>
</template>

<script setup>
//App principal - El router-view mostrará las diferentes vistas
</script>

<style>
  *{
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  }

  body {
    font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    background-color: #f5f5f5;
  }

  #app {
    min-height: 100vh;
  }
</style>
