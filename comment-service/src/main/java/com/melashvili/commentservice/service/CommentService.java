package com.melashvili.commentservice.service;

import com.melashvili.commentservice.model.AddCommentDTO;
import com.melashvili.commentservice.model.Comment;
import com.melashvili.commentservice.repository.CommentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;

@Service
public class CommentService {

    private CommentRepository commentRepository;

    @Autowired
    public void setCommentRepository(CommentRepository commentRepository) {
        this.commentRepository = commentRepository;
    }

    public List<Comment> getAllById(Long id) {
        List<Comment> allComments;
        allComments = commentRepository.findAllByPostId(id);
        return allComments;
    }

    public Comment addComment(AddCommentDTO addCommentDTO) {
        Comment comment = new Comment();

        comment.setContent(addCommentDTO.getContent().trim());
        comment.setPostId(addCommentDTO.getPostId());
        comment.setAuthor(addCommentDTO.getAuthor());
        comment.setDate(new Date());

        return commentRepository.save(comment);
    }
}
