import { Component, inject, signal, computed } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../services/post-card/post-card-service';
import { PostCategory } from '../../models/post-card/post-card-model';
import { PostCardComponent } from '../../components/post-card/post-card';
import { FriendService } from '../../services/amigos/amigos-services';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [FormsModule, PostCardComponent],
  templateUrl: './home.html',
})
export class HomeComponent {
  private postService = inject(PostService);
  private friendService = inject(FriendService);

  posts = this.postService.posts;
  categories: PostCategory[] = ['Anuncios', 'General', 'Preguntas', 'Humor', 'Noticias'];

  newContent = signal('');
  newCategory = signal<PostCategory>('General');

  activeTab = signal<'todos' | 'amigos'>('todos');
  categoryFilter = signal<PostCategory | 'todas'>('todas');

  filteredPosts = computed(() => {
  let list = this.posts().filter((p) => p.status === 'approved');

  if (this.categoryFilter() !== 'todas') {
    list = list.filter((p) => p.category === this.categoryFilter());
  }

  if (this.activeTab() === 'amigos') {
    list = list.filter((p) => this.friendService.isFriend(p.authorId));
  }

  return list;
});

  publish(): void {
    const content = this.newContent().trim();
    if (!content) return;

    this.postService.create(
      { content, category: this.newCategory() },
      { id: 'me', name: 'Tú', avatar: '🦊' }
    );
    this.newContent.set('');
  }

  onLike(id: string): void {
    this.postService.like(id);
  }

  onReport(id: string): void {
    this.postService.report(id);
  }

  onAddComment(event: { postId: string; content: string }): void {
  this.postService.addComment(event.postId, event.content, { name: 'Tú', avatar: '🦊' });
}
}