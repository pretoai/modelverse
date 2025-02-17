from datetime import datetime
from typing import List, Optional
from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Table
from sqlalchemy.orm import relationship
from database import Base

# Many-to-many relationship table for discussion tags
discussion_tags = Table(
    'discussion_tags',
    Base.metadata,
    Column('discussion_id', Integer, ForeignKey('discussions.id')),
    Column('tag_id', Integer, ForeignKey('tags.id'))
)

class Discussion(Base):
    __tablename__ = 'discussions'

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, index=True)
    content = Column(String)
    author_id = Column(Integer, ForeignKey('users.id'))
    category_id = Column(Integer, ForeignKey('discussion_categories.id'))
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    author = relationship("User", back_populates="discussions")
    category = relationship("DiscussionCategory", back_populates="discussions")
    replies = relationship("Reply", back_populates="discussion", cascade="all, delete-orphan")
    tags = relationship("Tag", secondary=discussion_tags, back_populates="discussions")
    upvotes = relationship("DiscussionUpvote", back_populates="discussion", cascade="all, delete-orphan")

    @property
    def upvote_count(self) -> int:
        return len(self.upvotes)

    @property
    def reply_count(self) -> int:
        return len(self.replies)

class DiscussionCategory(Base):
    __tablename__ = 'discussion_categories'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)
    slug = Column(String, unique=True, index=True)
    icon = Column(String)
    description = Column(String)

    # Relationships
    discussions = relationship("Discussion", back_populates="category")

    @property
    def discussion_count(self) -> int:
        return len(self.discussions)

class Reply(Base):
    __tablename__ = 'replies'

    id = Column(Integer, primary_key=True, index=True)
    content = Column(String)
    author_id = Column(Integer, ForeignKey('users.id'))
    discussion_id = Column(Integer, ForeignKey('discussions.id'))
    parent_reply_id = Column(Integer, ForeignKey('replies.id'), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    # Relationships
    author = relationship("User", back_populates="replies")
    discussion = relationship("Discussion", back_populates="replies")
    parent_reply = relationship("Reply", remote_side=[id], backref="child_replies")
    upvotes = relationship("ReplyUpvote", back_populates="reply", cascade="all, delete-orphan")
    mentions = relationship("User", secondary="reply_mentions", back_populates="mentioned_in_replies")

    @property
    def upvote_count(self) -> int:
        return len(self.upvotes)

class Tag(Base):
    __tablename__ = 'tags'

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True)

    # Relationships
    discussions = relationship("Discussion", secondary=discussion_tags, back_populates="tags")

class DiscussionUpvote(Base):
    __tablename__ = 'discussion_upvotes'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    discussion_id = Column(Integer, ForeignKey('discussions.id'))
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="discussion_upvotes")
    discussion = relationship("Discussion", back_populates="upvotes")

class ReplyUpvote(Base):
    __tablename__ = 'reply_upvotes'

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    reply_id = Column(Integer, ForeignKey('replies.id'))
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    user = relationship("User", back_populates="reply_upvotes")
    reply = relationship("Reply", back_populates="upvotes")

# Table for tracking user mentions in replies
reply_mentions = Table(
    'reply_mentions',
    Base.metadata,
    Column('reply_id', Integer, ForeignKey('replies.id')),
    Column('user_id', Integer, ForeignKey('users.id'))
)
