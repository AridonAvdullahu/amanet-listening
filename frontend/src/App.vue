<script setup lang="ts">
import { computed, ref } from "vue";
import KeywordSearch from "./components/KeywordSearch.vue";
import PostList from "./components/PostList.vue";
import ReplyReview from "./components/ReplyReview.vue";
import { searchPosts } from "./services/posts-api";
import type { SocialPost } from "./types/social-post";

const POSTS_PER_PAGE = 20;

const keywords = ref<string[]>([]);
const posts = ref<SocialPost[]>([]);
const remainingPosts = ref<SocialPost[]>([]);
const searchPages = ref<{ keyword: string; cursor: string | null }[]>([]);
const selectedPost = ref<SocialPost | null>(null);

const searching = ref(false);
const isLoadingMore = ref(false);
const searchError = ref("");
const loadMoreError = ref("");

const isLoading = computed(() => searching.value || isLoadingMore.value);

const hasMore = computed(
  () =>
    remainingPosts.value.length > 0 ||
    searchPages.value.some((page) => page.cursor !== null),
);

const addPosts = (newPosts: SocialPost[]) => {
  const existingIds = new Set(
    [...posts.value, ...remainingPosts.value].map(({ id }) => id),
  );

  for (const post of newPosts) {
    if (existingIds.has(post.id)) continue;

    remainingPosts.value.push(post);
    existingIds.add(post.id);
  }
};

const displayNextPosts = () => {
  posts.value.push(...remainingPosts.value.splice(0, POSTS_PER_PAGE));
};

const search = async (newKeywords: string[]) => {
  if (isLoading.value || !newKeywords.length) return;

  keywords.value = [...newKeywords];
  posts.value = [];
  remainingPosts.value = [];
  searchPages.value = [];
  selectedPost.value = null;

  searchError.value = "";
  loadMoreError.value = "";
  searching.value = true;

  try {
    const results = await Promise.all(
      newKeywords.map(async (keyword) => ({
        keyword,
        ...(await searchPosts(keyword)),
      })),
    );

    searchPages.value = results.map(({ keyword, cursor }) => ({
      keyword,
      cursor,
    }));

    addPosts(results.flatMap(({ posts }) => posts));
    displayNextPosts();

    selectedPost.value = posts.value[0] ?? null;
  } catch {
    searchError.value = "Could not load posts. Please try again.";
  } finally {
    searching.value = false;
  }
};

const loadMore = async () => {
  if (isLoading.value || !hasMore.value) return;

  isLoadingMore.value = true;
  loadMoreError.value = "";

  try {
    if (remainingPosts.value.length < POSTS_PER_PAGE) {
      const pagesToLoad = searchPages.value.filter(
        ({ cursor }) => cursor !== null,
      );

      const results = await Promise.all(
        pagesToLoad.map(async ({ keyword, cursor }) => ({
          keyword,
          ...(await searchPosts(keyword, cursor ?? undefined)),
        })),
      );

      for (const result of results) {
        const page = searchPages.value.find(
          (page) => page.keyword === result.keyword,
        );

        if (page) page.cursor = result.cursor;
      }

      addPosts(results.flatMap(({ posts }) => posts));
    }

    displayNextPosts();
  } catch {
    loadMoreError.value = "Could not load more posts. Please try again.";
  } finally {
    isLoadingMore.value = false;
  }
};
</script>

<template>
  <div
    class="flex min-h-screen flex-col bg-neutral-50 text-neutral-950 antialiased xl:h-dvh xl:overflow-hidden"
  >
    <main
      class="mx-auto flex min-h-0 w-full max-w-[1440px] flex-1 flex-col px-5 py-8 sm:px-8 lg:px-10"
    >
      <header class="shrink-0">
        <p class="text-xs font-semibold tracking-[0.18em] text-teal-700">
          AMANET · SOCIAL LISTENING
        </p>

        <h1
          class="mt-3 max-w-3xl text-3xl font-semibold leading-tight tracking-tight sm:text-4xl"
        >
          Find a conversation worth having.
        </h1>

        <p class="mt-3 text-sm leading-6 text-neutral-500">
          Discover public conversations and prepare thoughtful replies for
          review.
        </p>
      </header>

      <div class="mt-6 shrink-0">
        <KeywordSearch :is-searching="isLoading" @search="search" />
      </div>

      <section
        v-if="keywords.length"
        class="mt-8 flex min-h-0 flex-1 flex-col"
        aria-label="Search results"
      >
        <p v-if="searching" role="status" class="py-8 text-sm text-neutral-500">
          Searching public posts...
        </p>

        <p
          v-else-if="searchError"
          role="alert"
          class="py-8 text-sm text-red-700"
        >
          {{ searchError }}
        </p>

        <div
          v-else
          class="grid min-h-0 flex-1 grid-cols-1 gap-6 xl:grid-cols-2"
        >
          <div
            role="region"
            aria-label="Public posts"
            tabindex="0"
            class="min-h-0 min-w-0 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 xl:overflow-y-auto xl:pr-3"
          >
            <PostList
              :posts="posts"
              :selected-post-id="selectedPost?.id ?? null"
              @select="selectedPost = $event"
            />

            <div
              v-if="hasMore || loadMoreError"
              class="flex flex-col items-center gap-3 py-6"
            >
              <p
                v-if="loadMoreError"
                role="alert"
                class="text-center text-sm text-red-700"
              >
                {{ loadMoreError }}
              </p>

              <button
                v-if="hasMore"
                type="button"
                :disabled="isLoading"
                :aria-busy="isLoadingMore"
                class="inline-flex min-w-40 cursor-pointer items-center justify-center rounded-xl border border-neutral-300 bg-white px-6 py-3 text-sm font-medium text-neutral-700 shadow-sm transition hover:border-teal-600 hover:text-teal-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-wait disabled:opacity-60"
                @click="loadMore"
              >
                {{ isLoadingMore ? "Loading..." : "Load more" }}
              </button>

              <span v-if="isLoadingMore" role="status" class="sr-only">
                Loading more posts...
              </span>
            </div>

            <p
              v-else-if="posts.length"
              class="py-6 text-center text-sm text-neutral-400"
            >
              No more results available.
            </p>
          </div>

          <aside
            v-if="selectedPost"
            aria-label="Reply review"
            tabindex="0"
            class="min-h-0 min-w-0 rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 sm:p-6 xl:overflow-y-auto"
          >
            <ReplyReview :key="selectedPost.id" :post="selectedPost" />
          </aside>
        </div>
      </section>
    </main>
  </div>
</template>
