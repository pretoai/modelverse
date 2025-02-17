import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { NzTableModule } from 'ng-zorro-antd/table';
import { NzModalModule, NzModalService } from 'ng-zorro-antd/modal';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzMessageService } from 'ng-zorro-antd/message';
import { ModelVerificationService } from '../../services/model-verification.service';

@Component({
  selector: 'app-admin-verification',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    NzTableModule,
    NzModalModule,
    NzButtonModule,
    NzInputModule
  ],
  template: `
    <div class="container mx-auto p-6">
      <h2 class="text-2xl font-semibold mb-6">Pending Verification Requests</h2>

      <nz-table
        #basicTable
        [nzData]="pendingRequests"
        [nzLoading]="isLoading"
        [nzPageSize]="10"
      >
        <thead>
          <tr>
            <th>Company</th>
            <th>Model Link</th>
            <th>Submitted</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          <tr *ngFor="let request of basicTable.data">
            <td>
              <div class="flex flex-col">
                <span class="font-medium">{{ request.companyName }}</span>
                <a [href]="request.website" target="_blank" class="text-sm text-blue-600">
                  {{ request.website }}
                </a>
              </div>
            </td>
            <td>
              <a [href]="request.modelLink" target="_blank" class="text-blue-600">
                {{ request.modelLink }}
              </a>
            </td>
            <td>{{ request.createdAt | date }}</td>
            <td>
              <div class="space-x-2">
                <button
                  nz-button
                  nzType="primary"
                  (click)="showApproveModal(request)"
                >
                  Approve
                </button>
                <button
                  nz-button
                  nzDanger
                  (click)="showRejectModal(request)"
                >
                  Reject
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </nz-table>

      <!-- Request Details Modal -->
      <ng-template #requestDetailsModal>
        <div class="p-4">
          <h3 class="text-lg font-semibold mb-4">Verification Request Details</h3>
          
          <div class="space-y-4">
            <div>
              <label class="font-medium">Company:</label>
              <p>{{ selectedRequest?.companyName }}</p>
            </div>
            
            <div>
              <label class="font-medium">Website:</label>
              <p>
                <a [href]="selectedRequest?.website" target="_blank" class="text-blue-600">
                  {{ selectedRequest?.website }}
                </a>
              </p>
            </div>
            
            <div>
              <label class="font-medium">Model Link:</label>
              <p>
                <a [href]="selectedRequest?.modelLink" target="_blank" class="text-blue-600">
                  {{ selectedRequest?.modelLink }}
                </a>
              </p>
            </div>
            
            <div>
              <label class="font-medium">Justification:</label>
              <p class="whitespace-pre-line">{{ selectedRequest?.justification }}</p>
            </div>

            <div *ngIf="isRejecting">
              <label class="font-medium">Rejection Reason:</label>
              <textarea
                nz-input
                [(ngModel)]="rejectionReason"
                [nzAutosize]="{ minRows: 3, maxRows: 5 }"
                placeholder="Please provide a reason for rejection"
                class="w-full mt-2"
              ></textarea>
            </div>
          </div>
        </div>
      </ng-template>
    </div>
  `
})
export class AdminVerificationComponent implements OnInit {
  pendingRequests: any[] = [];
  isLoading = true;
  selectedRequest: any = null;
  isRejecting = false;
  rejectionReason = '';

  constructor(
    private modelVerificationService: ModelVerificationService,
    private modal: NzModalService,
    private message: NzMessageService
  ) {}

  ngOnInit() {
    this.loadPendingRequests();
  }

  async loadPendingRequests() {
    try {
      this.isLoading = true;
      this.pendingRequests = await this.modelVerificationService
        .getPendingVerifications()
        .toPromise();
    } catch (error) {
      this.message.error('Failed to load pending requests');
    } finally {
      this.isLoading = false;
    }
  }

  showApproveModal(request: any) {
    this.selectedRequest = request;
    this.isRejecting = false;

    this.modal.create({
      nzTitle: 'Approve Verification Request',
      nzContent: this.requestDetailsModal,
      nzOnOk: () => this.approveRequest(request.id),
      nzOkText: 'Approve',
      nzCancelText: 'Cancel',
      nzWidth: '600px'
    });
  }

  showRejectModal(request: any) {
    this.selectedRequest = request;
    this.isRejecting = true;
    this.rejectionReason = '';

    this.modal.create({
      nzTitle: 'Reject Verification Request',
      nzContent: this.requestDetailsModal,
      nzOnOk: () => this.rejectRequest(request.id),
      nzOkText: 'Reject',
      nzOkDanger: true,
      nzCancelText: 'Cancel',
      nzWidth: '600px'
    });
  }

  async approveRequest(requestId: number) {
    try {
      await this.modelVerificationService.approveVerification(requestId).toPromise();
      this.message.success('Request approved successfully');
      this.loadPendingRequests();
    } catch (error) {
      this.message.error('Failed to approve request');
    }
  }

  async rejectRequest(requestId: number) {
    if (!this.rejectionReason.trim()) {
      this.message.error('Please provide a rejection reason');
      return false;
    }

    try {
      await this.modelVerificationService
        .rejectVerification(requestId, this.rejectionReason)
        .toPromise();
      this.message.success('Request rejected successfully');
      this.loadPendingRequests();
    } catch (error) {
      this.message.error('Failed to reject request');
    }
  }
}
