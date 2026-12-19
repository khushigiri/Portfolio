import {Component} from '@angular/core';
import {bootstrapApplication} from '@angular/platform-browser';
import {FormsModule} from '@angular/forms';
import {CommonModule} from '@angular/common';

type Content = Record<string, unknown>;
type Message = {id:number;name:string;email:string;message:string;received_at:string};

@Component({
  selector:'app-root', standalone:true, imports:[CommonModule,FormsModule],
  template: `
    <header><strong>khushi<span>.dev</span> / Admin</strong><a href="/">Public portfolio</a><button *ngIf="authenticated" class="secondary" (click)="logout()">Sign out</button></header>
    <main *ngIf="!authenticated" class="login">
      <h1>Portfolio admin</h1><p>Sign in to manage your portfolio content and contact messages.</p>
      <form (ngSubmit)="login()"><label>Username<input name="username" autocomplete="username" [(ngModel)]="username" required></label><label>Password<input name="password" type="password" autocomplete="current-password" [(ngModel)]="password" required></label><button [disabled]="busy">Sign in</button></form>
      <p class="status" role="status">{{status}}</p>
    </main>
    <main *ngIf="authenticated" class="workspace">
      <nav><h2>Manage content</h2><button *ngFor="let s of sections" [class.active]="selected===s" (click)="changeSection(s)">{{labels[s]}}</button><button [class.active]="selected==='messages'" (click)="inbox()">Contact inbox</button></nav>
      <section class="panel" *ngIf="selected!=='messages'">
        <h1>{{labels[selected]}}</h1><p>Edit the selected section as structured JSON. Save publishes changes to the connected public portfolio.</p>
        <label>Section data<textarea spellcheck="false" [(ngModel)]="editor" (ngModelChange)="dirty=true" rows="23"></textarea></label>
        <div class="actions"><button [disabled]="busy||!dirty" (click)="save()">Save to PostgreSQL</button><button class="secondary" [disabled]="!dirty" (click)="reset()">Discard local changes</button></div>
        <p class="status" role="status">{{status}}</p>
      </section>
      <section class="panel" *ngIf="selected==='messages'"><div class="top"><h1>Contact inbox</h1><button [disabled]="busy" (click)="inbox()">Refresh</button></div><p *ngIf="!messages.length">No messages to display.</p><article *ngFor="let m of messages" class="message"><strong>{{m.name}}</strong> · {{m.email}}<small>{{m.received_at | date:'medium'}}</small><p>{{m.message}}</p><button class="secondary" (click)="remove(m.id)">Delete</button></article><p class="status" role="status">{{status}}</p></section>
    </main>
  `
})
class App {
  username='khushi';password='';authenticated=false;busy=false;status='';selected='profile';editor='';dirty=false;
  private authorization=''; content:Content={};messages:Message[]=[];
  labels:Record<string,string>={profile:'Profile',experience:'Experience',skills:'Skills',projects:'Projects',education:'Education',certifications:'Certifications',achievements:'Achievements',articles:'Technical journal'};
  sections=Object.keys(this.labels);
  private async request(path:string,init:RequestInit={}){
    const r=await fetch(path,{...init,headers:{'Authorization':this.authorization,'Content-Type':'application/json',...init.headers}});
    if(!r.ok)throw new Error(r.status===401?'Incorrect credentials or expired access.':r.status===400?'Invalid content. Check the existing JSON structure.':'Request failed. Check the API connection.');
    return r.json();
  }
  async login(){
    this.busy=true;this.status='';
    try {this.authorization='Basic '+btoa(this.username+':'+this.password);this.content=await this.request('/api/admin/portfolio');this.authenticated=true;this.selected='profile';this.reset();this.password='';}
    catch(e){this.authorization='';this.status=(e as Error).message} finally{this.busy=false}
  }
  logout(){this.authorization='';this.authenticated=false;this.password='';this.content={};this.messages=[];this.editor='';this.dirty=false;this.status=''}
  reset(){this.editor=JSON.stringify(this.content[this.selected],null,2);this.dirty=false;this.status=''}
  changeSection(s:string){if(this.dirty&&!confirm('Discard unsaved edits?'))return;this.selected=s;this.reset()}
  async save(){
    this.busy=true;this.status='';
    try{const updated={...this.content,[this.selected]:JSON.parse(this.editor)};await this.request('/api/admin/portfolio',{method:'PUT',body:JSON.stringify(updated)});this.content=updated;this.dirty=false;this.status='Saved successfully.'}
    catch(e){this.status=(e as Error).message}finally{this.busy=false}
  }
  async inbox(){if(this.dirty&&!confirm('Discard unsaved edits?'))return;this.dirty=false;this.selected='messages';this.busy=true;this.status='';try{this.messages=await this.request('/api/admin/messages')}catch(e){this.status=(e as Error).message}finally{this.busy=false}}
  async remove(id:number){if(!confirm('Permanently delete this message?'))return;try{await this.request('/api/admin/messages/'+id,{method:'DELETE'});await this.inbox()}catch(e){this.status=(e as Error).message}}
}

bootstrapApplication(App).catch(console.error);
